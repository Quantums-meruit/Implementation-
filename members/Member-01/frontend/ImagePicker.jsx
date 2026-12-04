import { useEffect, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, UploadCloud } from "lucide-react";
import api from "../../Member-02/frontend/api.js";

// Reuse this helper after a resource has been created and has an upload endpoint.
export async function uploadImage(endpoint, file) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await api.post(endpoint, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data.data;
}

export async function removeImage(endpoint, extra = {}) {
  return api.delete(endpoint, { data: extra });
}

export default function ImagePicker({ label, file, onChange, currentUrl = "", endpoint, onUploaded, onRemoved, helper = "JPG, PNG or WebP · up to 5 MB" }) {
  const [preview, setPreview] = useState("");
  const [internalFile, setInternalFile] = useState(null);
  const selectedFile = file === undefined ? internalFile : file;
  const setSelectedFile = nextFile => onChange ? onChange(nextFile) : setInternalFile(nextFile);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!selectedFile) { setPreview(""); return undefined; }
    const url = URL.createObjectURL(selectedFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  async function uploadSelected() {
    if (!selectedFile || !endpoint) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await uploadImage(endpoint, selectedFile);
      onUploaded?.(result);
      setSelectedFile(null);
      setMessage("Image saved.");
    } catch (error) {
      setMessage(error.response?.data?.message || "The image could not be uploaded.");
    } finally { setBusy(false); }
  }

  async function removeCurrent() {
    if (!endpoint || !currentUrl) return;
    setBusy(true);
    setMessage("");
    try {
      await removeImage(endpoint);
      onRemoved?.();
      setMessage("Image removed.");
    } catch (error) {
      setMessage(error.response?.data?.message || "The image could not be removed.");
    } finally { setBusy(false); }
  }

  return <div className="image-picker">
    <div className="image-picker-heading"><strong>{label}</strong><small>{helper}</small></div>
    {(preview || currentUrl) && <img className="image-picker-preview" src={preview || currentUrl} alt={label + " preview"}/>}
    <label className="image-picker-select"><ImagePlus size={15}/><span>{selectedFile ? "Choose a different image" : "Choose image"}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setSelectedFile(event.target.files?.[0] || null)}/></label>
    {endpoint && selectedFile && <button type="button" className="image-picker-action" disabled={busy} onClick={uploadSelected}>{busy ? <LoaderCircle size={14} className="spin"/> : <UploadCloud size={14}/>} Upload image</button>}
    {endpoint && currentUrl && !selectedFile && <button type="button" className="image-picker-remove" disabled={busy} onClick={removeCurrent}><Trash2 size={13}/> Remove image</button>}
    {message && <small className="image-picker-message" role="status">{message}</small>}
  </div>;
}
