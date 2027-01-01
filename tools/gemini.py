"""Gemini helper: make images, generate speech, and watch videos.

  python3 tools/gemini.py image "prompt" output-name
  python3 tools/gemini.py voice "text" output.wav [VoiceName]
  python3 tools/gemini.py watch video.mp4 "question"
  python3 tools/gemini.py watch https://www.youtube.com/watch?v=ID "question"

Never put a key in this file. In Claude cloud sessions the environment's network
secret supplies it; elsewhere, set GEMINI_API_KEY. Set M=<model> to pick a model.
Images need billing enabled on the key's Google project.
"""
import sys,os,json,base64,urllib.request,urllib.error,wave,mimetypes
B="https://generativelanguage.googleapis.com/v1beta/models/"
WATCH=["gemini-3.8-flash","gemini-3.5-flash","gemini-3.7-flash","gemini-3.5-flash-lite"]
TIMEOUT=int(os.getenv("GEMINI_TIMEOUT") or 120)  # seconds per model
def call(models,parts,cfg=None):
    """Try each model in turn, moving on only if one is overloaded or hangs."""
    if os.getenv("M"):models=[os.environ["M"]]
    body={"contents":[{"role":"user","parts":parts}]}
    if cfg:body["generationConfig"]=cfg
    for model in models:
        req=urllib.request.Request(B+model+":generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":os.getenv("GEMINI_API_KEY") or "placeholder"})
        try:
            with urllib.request.urlopen(req,timeout=TIMEOUT) as resp:d=json.load(resp)
        except urllib.error.HTTPError as e:
            err=f"{model} HTTP {e.code}: {e.read().decode()[:900]}"
            if e.code!=503:sys.exit(err)
        except (TimeoutError,urllib.error.URLError) as e:
            err=f"{model}: {e}"
        else:
            try:return d["candidates"][0]["content"]["parts"]
            except (KeyError,IndexError):sys.exit("no content: "+json.dumps(d)[:900])
        print(err.split("{")[0].strip(),"- unavailable",file=sys.stderr)
    sys.exit(err)
def blob(ps):
    for p in ps:
        if "inlineData" in p and not p.get("thought"):return p["inlineData"]["mimeType"],base64.b64decode(p["inlineData"]["data"])
    sys.exit("no media: "+json.dumps(ps)[:600])
if len(sys.argv)<4 or sys.argv[1] not in ("image","voice","watch"):sys.exit(__doc__)
cmd,a,b=sys.argv[1:4]
if cmd=="image":
    m,d=blob(call(["gemini-nano-banana-3"],[{"text":a}],{"responseModalities":["TEXT","IMAGE"]}))
    b+=mimetypes.guess_extension(m) or ".png";open(b,"wb").write(d);print(b,m,len(d))
elif cmd=="voice":
    v=sys.argv[4] if len(sys.argv)>4 else "Kore"
    m,d=blob(call(["gemini-3.8-flash-tts"],[{"text":a}],{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}))
    if d[:4]==b"RIFF":open(b,"wb").write(d)
    else:
        rate=int(m.split("rate=")[1].split(";")[0]) if "rate=" in m else 24000
        w=wave.open(b,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(d);w.close()
    print(b,m,len(d))
elif cmd=="watch":
    p={"fileData":{"fileUri":a}} if a.startswith("http") else {"inlineData":{"mimeType":mimetypes.guess_type(a)[0],"data":base64.b64encode(open(a,"rb").read()).decode()}}
    print("".join(x.get("text","") for x in call(WATCH,[p,{"text":b}]) if not x.get("thought")))
