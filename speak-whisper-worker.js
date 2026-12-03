// Speech-to-text that runs on your own computer, for speak.html.
// It uses the Whisper "base" model through transformers.js. The first run downloads
// the model (about 80 MB); the browser keeps it, so later runs start fast.
// It runs in a worker so the page does not freeze while it works.
import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

env.allowLocalModels = false; // always fetch the model from Hugging Face, never from this site

const MODEL = "onnx-community/whisper-base";
let asrPromise = null;
const files = {}; // file name -> { loaded, total }, to show one download percent

function getAsr() {
  if (!asrPromise) {
    asrPromise = pipeline("automatic-speech-recognition", MODEL, {
      dtype: "q8",
      device: "wasm",
      progress_callback: p => {
        if (p.status === "progress" && p.file && p.total) {
          files[p.file] = { loaded: p.loaded, total: p.total };
          let loaded = 0, total = 0;
          for (const f of Object.values(files)) { loaded += f.loaded; total += f.total; }
          self.postMessage({ type: "download", loaded, total });
        }
      }
    }).catch(err => { asrPromise = null; throw err; });
  }
  return asrPromise;
}

self.onmessage = async e => {
  const { audio, language } = e.data;
  try {
    self.postMessage({ type: "loading" });
    const asr = await getAsr();
    self.postMessage({ type: "working" });
    const out = await asr(audio, { language, task: "transcribe", chunk_length_s: 30, stride_length_s: 5 });
    self.postMessage({ type: "done", text: (out.text || "").trim() });
  } catch (err) {
    self.postMessage({ type: "error", message: String((err && err.message) || err) });
  }
};
