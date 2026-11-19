#!/usr/bin/env python3
"""Record every phrase in the Kiswahili Mwalimu app with Google Cloud Text-to-Speech (sw-KE).

Usage:
  export GOOGLE_TTS_API_KEY=...        # key restricted to the Cloud Text-to-Speech API
  python3 gen_swahili_audio.py         # records all phrases into ./audio and builds kiswahili-audio.zip
  python3 gen_swahili_audio.py --voices          # list the Kenyan Swahili voices available
  VOICE=sw-KE-Chirp3-HD-Kore python3 gen_swahili_audio.py   # pick a specific voice
  python3 gen_swahili_audio.py --sample          # one test phrase per voice into ./samples

No API key? If gcloud is installed and logged in, the script uses `gcloud auth print-access-token`.
Standard library only. Re-running skips files that already exist.
"""
import json, os, sys, base64, subprocess, urllib.request, urllib.error, zipfile, time

API = "https://texttospeech.googleapis.com/v1"
KEY = os.environ.get("GOOGLE_TTS_API_KEY", "").strip()
PHRASES = json.loads('[{"id": "925eb34f", "text": "matatu"}, {"id": "e3b69896", "text": "matatu. Nilipanda matatu hadi mjini."}, {"id": "a65cafab", "text": "kituo"}, {"id": "5d9d2bef", "text": "kituo. Nishushe kituo kijacho."}, {"id": "9e94ee60", "text": "nauli"}, {"id": "4a352e78", "text": "nauli. Nauli ni shilingi themanini."}, {"id": "e653f755", "text": "kushuka"}, {"id": "3514acb7", "text": "kushuka. Nitashuka hapa, tafadhali."}, {"id": "d01171c3", "text": "kupanda"}, {"id": "4a44d3f9", "text": "kupanda. Tulipanda basi saa moja asubuhi."}, {"id": "0c54f14a", "text": "msongamano wa magari"}, {"id": "fdaf7da3", "text": "msongamano wa magari. Kuna msongamano wa magari Thika Road."}, {"id": "c09346ee", "text": "dereva"}, {"id": "afbd5f61", "text": "dereva. Dereva aliendesha polepole."}, {"id": "2ca6a4a4", "text": "chenji"}, {"id": "116a3639", "text": "chenji. Nirudishie chenji yangu."}, {"id": "21962271", "text": "njia mbadala"}, {"id": "fc673f5e", "text": "njia mbadala. Tutumie njia mbadala."}, {"id": "437b2056", "text": "kushoto"}, {"id": "a8ca8666", "text": "kushoto. Geuka kushoto kwenye kona."}, {"id": "d68eee9d", "text": "kulia"}, {"id": "844e9799", "text": "kulia. Ofisi iko upande wa kulia."}, {"id": "f3e52b8b", "text": "abiria"}, {"id": "9233ce1f", "text": "abiria. Abiria wote walishuka."}, {"id": "45770bfd", "text": "miadi"}, {"id": "b040d82a", "text": "miadi. Nina miadi na daktari saa nne."}, {"id": "e7b3b74e", "text": "kikao"}, {"id": "26ff2a2b", "text": "kikao. Kikao kitaanza saa tatu."}, {"id": "3dc35027", "text": "tarehe ya mwisho"}, {"id": "1cf128bf", "text": "tarehe ya mwisho. Tarehe ya mwisho ni Ijumaa."}, {"id": "e1cf859a", "text": "ripoti"}, {"id": "334e1dec", "text": "ripoti. Ripoti iko tayari."}, {"id": "3ee28ff0", "text": "kiliahirishwa"}, {"id": "8e250657", "text": "kiliahirishwa. Kikao kiliahirishwa hadi Jumatatu."}, {"id": "fd955f70", "text": "kuahirisha"}, {"id": "35f2bde2", "text": "kuahirisha. Tunaweza kuahirisha mkutano?"}, {"id": "d6f2cb14", "text": "barua pepe"}, {"id": "0a0dd622", "text": "barua pepe. Nimekutumia barua pepe."}, {"id": "b04cbeb7", "text": "barua pepe hiyo"}, {"id": "ee860ab8", "text": "barua pepe hiyo. Barua pepe hiyo ilifika jana."}, {"id": "1db3f39c", "text": "mkurugenzi"}, {"id": "79f5a58c", "text": "mkurugenzi. Mkurugenzi yuko safarini."}, {"id": "12d0c1b6", "text": "mfanyakazi mwenzangu"}, {"id": "55a41265", "text": "mfanyakazi mwenzangu. Mfanyakazi mwenzangu atanisaidia."}, {"id": "36992ec0", "text": "kuwasilisha"}, {"id": "fa867567", "text": "kuwasilisha. Lazima tuwasilishe ripoti leo."}, {"id": "83bde35d", "text": "likizo"}, {"id": "45d3fae0", "text": "likizo. Niko likizo wiki ijayo."}, {"id": "7f4c1560", "text": "kuidhinisha"}, {"id": "6901b5bb", "text": "kuidhinisha. Meneja ameidhinisha bajeti."}, {"id": "34c305cb", "text": "muhtasari"}, {"id": "5a9cc48c", "text": "muhtasari. Andika muhtasari wa kikao."}, {"id": "e8a8c1cc", "text": "kuthibitisha"}, {"id": "745e4be5", "text": "kuthibitisha. Naomba kuthibitisha miadi yangu."}, {"id": "39bb6f86", "text": "mradi"}, {"id": "bfd8469e", "text": "mradi. Mradi huu ni muhimu sana."}, {"id": "4a034c40", "text": "majukumu"}, {"id": "fbaab9b0", "text": "majukumu. Majukumu yangu ni mengi wiki hii."}, {"id": "91123fe0", "text": "mshahara"}, {"id": "e5cd04c4", "text": "mshahara. Mshahara hulipwa mwisho wa mwezi."}, {"id": "9892a94e", "text": "ingawa"}, {"id": "a01067fb", "text": "ingawa. Ingawa mvua ilinyesha, tulifika."}, {"id": "1ed675e9", "text": "kwa hivyo"}, {"id": "d688a733", "text": "kwa hivyo. Nimechoka, kwa hivyo nitalala mapema."}, {"id": "b08a464a", "text": "hata hivyo"}, {"id": "7b597232", "text": "hata hivyo. Hata hivyo, kazi iliendelea."}, {"id": "00598019", "text": "isitoshe"}, {"id": "66d79f1d", "text": "isitoshe. Isitoshe, bei ni nafuu."}, {"id": "824da1a2", "text": "badala ya"}, {"id": "b0d39c82", "text": "badala ya. Nilikunywa chai badala ya kahawa."}, {"id": "84e4b4ca", "text": "mwenye nyumba"}, {"id": "c58224bd", "text": "mwenye nyumba. Mwenye nyumba ameongeza kodi."}, {"id": "8e6b4178", "text": "kodi ya nyumba"}, {"id": "6c731392", "text": "kodi ya nyumba. Nimelipa kodi ya nyumba kwa M-Pesa."}, {"id": "e213292c", "text": "jirani"}, {"id": "afe64e0a", "text": "jirani. Jirani yangu ni mkarimu."}, {"id": "defd88d0", "text": "bomba"}, {"id": "5c8192b1", "text": "bomba. Bomba la jikoni limevunjika."}, {"id": "3ec3b665", "text": "fundi"}, {"id": "ace41549", "text": "fundi. Nitamwita fundi kesho."}, {"id": "294f77db", "text": "Lazima tumalize ripoti leo."}, {"id": "f7a321e7", "text": "Lazima utume barua pepe hiyo."}, {"id": "9dd2577b", "text": "Ni lazima nifike mapema kesho."}, {"id": "a4285afd", "text": "Lazima waidhinishe bajeti kabla ya Ijumaa."}, {"id": "bcc43660", "text": "Inabidi aongee na mkurugenzi."}, {"id": "64b9c460", "text": "Kikao kiliahirishwa hadi Jumatatu."}, {"id": "f9d9422a", "text": "Ripoti ilisomwa jana na meneja."}, {"id": "bbdd0cdf", "text": "Barua pepe ilitumwa asubuhi."}, {"id": "697990ab", "text": "Mradi huu uliidhinishwa na bodi."}, {"id": "937881b5", "text": "Ni muhimu tufike kwa wakati."}, {"id": "16154e5d", "text": "Habari za asubuhi Kevin. Kikao cha saa nne kimeahirishwa hadi kesho saa tatu. Mkurugenzi amesafiri Mombasa na atarudi leo jioni. Tafadhali hakikisha ripoti ya mradi iko tayari kabla ya kikao. Lazima tuiwasilishe kwa wakati. Ukipata nafasi, nitumie muhtasari wa bajeti leo mchana."}, {"id": "31ad0957", "text": "kimeahirishwa"}, {"id": "6223f5f3", "text": "saa nne"}, {"id": "59560cac", "text": "saa tatu"}, {"id": "478e7bd6", "text": "amesafiri"}, {"id": "240f2939", "text": "atarudi"}, {"id": "d9e6a828", "text": "hakikisha"}, {"id": "53dd31f1", "text": "tayari"}, {"id": "e6fd4040", "text": "tuiwasilishe"}, {"id": "6f430b21", "text": "kwa wakati"}, {"id": "3165d1c8", "text": "ukipata nafasi"}, {"id": "ed93ff04", "text": "nitumie"}, {"id": "c2fce5a3", "text": "mchana"}, {"id": "2af90384", "text": "jioni"}, {"id": "96a5e12e", "text": "TANGAZO KWA ABIRIA Kuanzia Jumatatu, matatu za njia ya 46 zitaanzia kituo kipya karibu na Kencom. Nauli ya asubuhi ni shilingi themanini, na jioni ni shilingi mia moja. Abiria wanaombwa kuwa na chenji kamili. Usipande gari lililojaa. Usalama wako ni muhimu kuliko haraka. Usimamizi wa Sacco"}, {"id": "ef32084f", "text": "tangazo"}, {"id": "2c56661a", "text": "kuanzia"}, {"id": "27ba7a3c", "text": "zitaanzia"}, {"id": "0fca7315", "text": "kipya"}, {"id": "7abcc87a", "text": "themanini"}, {"id": "c119ab5f", "text": "mia moja"}, {"id": "8d0f2576", "text": "wanaombwa"}, {"id": "a6d964dd", "text": "chenji kamili"}, {"id": "0ed807f4", "text": "usipande"}, {"id": "631e0e88", "text": "lililojaa"}, {"id": "5dafc5bd", "text": "usalama"}, {"id": "d71405bf", "text": "muhimu kuliko"}, {"id": "a155ef31", "text": "usimamizi"}, {"id": "4b90a2b1", "text": "Msongamano wa magari uliripotiwa kwenye barabara ya Mombasa asubuhi ya leo baada ya lori kuharibika karibu na uwanja wa ndege. Polisi wa trafiki waliwashauri madereva kutumia njia mbadala ya Expressway. Hata hivyo, wengi walilalamika kuhusu gharama ya kutumia barabara hiyo. Hali ilirudi kawaida saa sita mchana."}, {"id": "bf7a1b00", "text": "uliripotiwa"}, {"id": "e9323fa9", "text": "lori"}, {"id": "a480e9ba", "text": "kuharibika"}, {"id": "7a566928", "text": "uwanja wa ndege"}, {"id": "2b4e3d56", "text": "waliwashauri"}, {"id": "8bcaa27c", "text": "madereva"}, {"id": "d35da7c8", "text": "walilalamika"}, {"id": "fcb34d5a", "text": "gharama"}, {"id": "cdbeba79", "text": "hali"}, {"id": "5dae0659", "text": "ilirudi kawaida"}, {"id": "50ee2b4b", "text": "saa sita mchana"}, {"id": "96a90313", "text": "Kwa: Wafanyakazi wote Kutoka: Idara ya Rasilimali Watu Kuhusu: Likizo ya mwisho wa mwaka Wapendwa wafanyakazi, Ofisi itafungwa kuanzia tarehe 23 Desemba hadi tarehe 2 Januari. Kila mfanyakazi anaombwa kuwasilisha ombi la likizo kabla ya tarehe 5 Desemba. Maombi yatakayochelewa hayataidhinishwa. Kwa maswali yoyote, wasiliana na Bi. Achieng. Wenu, Rasilimali Watu"}, {"id": "7ca2f3b5", "text": "wafanyakazi"}, {"id": "41a6e396", "text": "idara"}, {"id": "9b608ac9", "text": "rasilimali watu"}, {"id": "11a35326", "text": "kuhusu"}, {"id": "e6d80480", "text": "wapendwa"}, {"id": "a2b7dfe5", "text": "itafungwa"}, {"id": "b67f1a29", "text": "anaombwa"}, {"id": "ed772648", "text": "ombi"}, {"id": "457346ce", "text": "maombi"}, {"id": "3052b341", "text": "yatakayochelewa"}, {"id": "ab48e857", "text": "hayataidhinishwa"}, {"id": "8406ab15", "text": "wasiliana na"}, {"id": "d7b9cd90", "text": "wenu"}, {"id": "be87fb75", "text": "Nitashuka hapa, tafadhali."}, {"id": "34dd8131", "text": "Nauli ni shilingi ngapi mpaka Westlands?"}, {"id": "4bf1f917", "text": "Kikao kimeahirishwa hadi kesho saa tatu."}, {"id": "9c47b34f", "text": "Lazima tumalize ripoti kabla ya Ijumaa."}, {"id": "824758c1", "text": "Ng\'ombe wanakula nyasi shambani."}, {"id": "b9a5f092", "text": "Samahani, naomba kuthibitisha miadi yangu."}, {"id": "2f53389a", "text": "Ingawa mvua ilinyesha, tulifika kwa wakati."}, {"id": "e80debc9", "text": "Habari za kazi? Salama, ila kuna msongamano."}, {"id": "db97e5bd", "text": "Nimekuletea chai na mandazi."}, {"id": "bd31e7d6", "text": "Ghorofa ya tatu, mlango wa kushoto."}, {"id": "a555b7bb", "text": "Eleza jinsi unavyosafiri kwenda kazini."}, {"id": "dcc08989", "text": "Kwa kawaida mimi hupanda matatu hadi mjini, kisha natembea hadi ofisini. Safari huchukua dakika arobaini ikiwa hakuna msongamano."}, {"id": "3579375c", "text": "Mwambie bosi wako kwamba ripoti itachelewa kidogo."}, {"id": "56731e0d", "text": "Samahani, ripoti itachelewa kidogo kwa sababu bado nasubiri takwimu za bajeti. Nitaiwasilisha kesho asubuhi."}, {"id": "cb3e867c", "text": "Ulifanya nini wikendi iliyopita?"}, {"id": "0271b749", "text": "Wikendi iliyopita nilicheza mpira na marafiki zangu Jumamosi, na Jumapili nilipumzika nyumbani."}, {"id": "edcf9c8f", "text": "Agiza chakula kwenye mkahawa."}, {"id": "25d89c4a", "text": "Habari, naomba chapati mbili na chai ya maziwa, tafadhali. Pia nipe maji baridi."}, {"id": "23c6b0a1", "text": "Eleza kwa nini lazima mmalize mradi wiki hii."}, {"id": "66e94cb4", "text": "Lazima tumalize mradi wiki hii kwa sababu mteja anataka kuuona Jumatatu. Kwa hivyo, kila mtu afanye kazi yake kwa wakati."}, {"id": "983bd9f8", "text": "Mwambie kondakta kwamba utashuka kituo kijacho."}, {"id": "142c7b15", "text": "Kondakta, nitashuka kituo kijacho, tafadhali. Na nirudishie chenji yangu."}, {"id": "4fbe8f76", "text": "Eleza mpango wako wa kesho."}, {"id": "bf630e55", "text": "Kesho nitaamka mapema, nitafanya mazoezi, kisha nitakuwa na kikao saa nne asubuhi."}, {"id": "79c35d69", "text": "Mpigie simu fundi kuhusu bomba lililovunjika."}, {"id": "4293be3c", "text": "Habari fundi, bomba la jikoni limevunjika na maji yanamwagika. Unaweza kuja leo mchana?"}, {"id": "f21c7ad2", "text": "Haraka haraka haina baraka."}, {"id": "d8f1d84f", "text": "Mtu ni watu."}, {"id": "cdd507b6", "text": "Asiyesikia la mkuu huvunjika guu."}, {"id": "886067d3", "text": "Haba na haba hujaza kibaba."}, {"id": "920fcc82", "text": "Usipoziba ufa utajenga ukuta."}, {"id": "7186c848", "text": "Penye nia pana njia."}, {"id": "a7ef2f8a", "text": "Maji yakimwagika hayazoleki."}, {"id": "90671978", "text": "Mgeni njoo, mwenyeji apone."}, {"id": "3e88cf48", "text": "Nyumba njema si mlango."}, {"id": "e3f26798", "text": "Halo Kevin, habari za asubuhi? Niko na dakika chache tu kabla ya kikao kingine. Nikusaidie vipi?"}, {"id": "426327f2", "text": "Panda, panda! Gari linaenda Ngong Road. Nauli ni mia moja. Unashuka wapi?"}, {"id": "c1553f6d", "text": "Karibu sana mteja! Leo nina nyanya safi kabisa, na sukuma wiki imetoka shambani asubuhi hii. Unahitaji nini?"}, {"id": "c94f16b2", "text": "Karibu, keti hapa. Jina langu ni Daktari Otieno. Unajisikiaje leo?"}, {"id": "8c2d3f04", "text": "Halo, Kamau hapa. Nimeona ujumbe wako. Kuna shida gani nyumbani?"}]')

def _req(method, path, body=None):
    url = API + path
    headers = {"Content-Type": "application/json; charset=utf-8"}
    if KEY:
        url += ("&" if "?" in url else "?") + "key=" + KEY
    else:
        try:
            tok = subprocess.check_output(["gcloud", "auth", "print-access-token"], text=True).strip()
        except Exception:
            sys.exit("Set GOOGLE_TTS_API_KEY, or install and log in to gcloud.")
        headers["Authorization"] = "Bearer " + tok
        proj = os.environ.get("GOOGLE_CLOUD_PROJECT")
        if proj:
            headers["x-goog-user-project"] = proj
    data = json.dumps(body).encode() if body is not None else None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers, method=method), timeout=60) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(2 ** attempt); continue
            sys.exit(f"Google API error {e.code}: {msg[:500]}")

def voices():
    vs = _req("GET", "/voices?languageCode=sw-KE").get("voices", [])
    return sorted(vs, key=lambda v: v["name"])

def pick_voice(vs):
    want = os.environ.get("VOICE")
    if want:
        return want
    for tag in ("Chirp3-HD", "Chirp-HD", "Neural2", "Wavenet", "Standard"):
        for v in vs:
            if tag in v["name"]:
                return v["name"]
    if vs:
        return vs[0]["name"]
    sys.exit("No sw-KE voices returned. Is the Text-to-Speech API enabled on this project?")

def synth(text, voice):
    body = {"input": {"text": text}, "voice": {"languageCode": "sw-KE", "name": voice},
            "audioConfig": {"audioEncoding": "MP3"}}
    return base64.b64decode(_req("POST", "/text:synthesize", body)["audioContent"])

def main():
    vs = voices()
    if "--voices" in sys.argv:
        for v in vs:
            print(v["name"], v.get("ssmlGender", ""))
        return
    if "--sample" in sys.argv:
        os.makedirs("samples", exist_ok=True)
        line = "Habari za asubuhi. Kikao kimeahirishwa hadi kesho saa tatu."
        for v in vs:
            open(f"samples/{v['name']}.mp3", "wb").write(synth(line, v["name"]))
            print("sample:", v["name"])
        return
    voice = pick_voice(vs)
    print(f"Voice: {voice}  ({len(PHRASES)} phrases)")
    os.makedirs("audio", exist_ok=True)
    for i, p in enumerate(PHRASES, 1):
        path = f"audio/{p['id']}.mp3"
        if os.path.exists(path) and os.path.getsize(path) > 0:
            continue
        open(path, "wb").write(synth(p["text"], voice))
        print(f"[{i}/{len(PHRASES)}] {p['text'][:60]}")
    with open("audio/manifest.json", "w") as f:
        json.dump({"voice": voice, "ids": [p["id"] for p in PHRASES]}, f)
    with zipfile.ZipFile("kiswahili-audio.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in sorted(os.listdir("audio")):
            z.write(os.path.join("audio", name), "audio/" + name)
    print("Done: kiswahili-audio.zip — send it back to Claude.")

if __name__ == "__main__":
    main()
