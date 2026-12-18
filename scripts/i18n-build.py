# Rebuilds src/i18n/<lang>.js from the translation tables in scripts/i18n-src/*.txt
# Each line: English|Kiswahili|Français|Español|Português|العربية
import glob, json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
langs = ["sw", "fr", "es", "pt", "ar"]
d = {l: {} for l in langs}
for f in sorted(glob.glob(os.path.join(root, "scripts/i18n-src/*.txt"))):
    for line in open(f, encoding="utf-8"):
        p = line.rstrip("\n").split("|")
        if len(p) != 6: continue
        for i, l in enumerate(langs): d[l][p[0]] = p[i + 1]
d["ar"]["Your"] = "خطة"
for l in langs:
    with open(os.path.join(root, "src/i18n", l + ".js"), "w", encoding="utf-8") as o:
        o.write("/* Celebrate – " + l + ": English text on the screen -> this language */\nI18N.dicts." + l + " = " + json.dumps(d[l], ensure_ascii=False, indent=0) + ";\n")
print({l: len(d[l]) for l in langs})
