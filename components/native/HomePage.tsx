"use client";
import { useState } from "react";
import type { NativeRouteProps } from "./registry";
import { HeroTool, ToolFrame, Dropzone, PrimaryAction, Section } from "../Layout";

export default function HomePage({content}: NativeRouteProps) {
 const [file,setFile]=useState<File|null>(null), [busy,setBusy]=useState(false), [url,setUrl]=useState(""), [error,setError]=useState("");
 async function clean(){ if(!file)return; setBusy(true); setError(""); try {
   const bytes=new Uint8Array(await file.arrayBuffer());
   let output:Blob;
   if(file.type==="image/png") { const bitmap=await createImageBitmap(file); const canvas=document.createElement("canvas"); canvas.width=bitmap.width; canvas.height=bitmap.height; const c=canvas.getContext("2d"); if(!c)throw new Error("decode"); c.drawImage(bitmap,0,0); output=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("encode")),"image/png")); }
   else if(file.type==="image/jpeg") { const bitmap=await createImageBitmap(file); const canvas=document.createElement("canvas"); canvas.width=bitmap.width; canvas.height=bitmap.height; const c=canvas.getContext("2d"); if(!c)throw new Error("decode"); c.drawImage(bitmap,0,0); output=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("encode")),"image/jpeg",0.94)); }
   else throw new Error("Unsupported format. Choose a PNG or JPEG image.");
   const check=await createImageBitmap(output); if(check.width===0||check.height===0) throw new Error("Could not verify cleaned image.");
   setUrl(URL.createObjectURL(output));
 } catch(e){setError(e instanceof Error?e.message:"Image could not be processed. Check the file and try again.");} finally{setBusy(false)} }
 return <><a className="ss-skip" href="#main">Skip to content</a><main id="main"><HeroTool title={content.h1} id="tool">
 <ToolFrame label="Image metadata remover" state={busy?"working":url?"success":error?"error":"idle"} error={error?"processing_error":undefined}>
 <div className="meta-tool" data-capability="clean-image-metadata" data-operation="clean-image-metadata">
 <label className="meta-drop">Choose an image to clean<input aria-label="Choose an image to clean" type="file" accept="image/png,image/jpeg" onChange={e=>{setFile(e.target.files?.[0]??null);setUrl("");setError("")}}/><span>{file?file.name:"PNG or JPEG · processed in your browser"}</span></label>
 <button className="meta-primary" aria-disabled={!file||busy} onClick={()=>void clean()}>{busy?"Cleaning image…":file?"Remove metadata":"Choose an image first"}</button>
 {busy&&<p role="status">Reading image and making a clean copy…</p>}{error&&<p role="alert" className="meta-error">{error}</p>}
 {url&&<div className="meta-result" data-tool-output="clean-image-metadata" data-state="success"><p>Cleaned copy ready</p><a className="meta-download" href={url} download={`clean-${file?.name??"image.png"}`}>Download clean image</a></div>}
 </div></ToolFrame>
 </HeroTool>
 <div className="meta-below">{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}>{s.body}</Section>)}</div>
 </main></>;
}
