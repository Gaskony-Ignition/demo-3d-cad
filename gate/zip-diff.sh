#!/usr/bin/env bash
# What is in the release zips: gate/zip-diff.sh <standard.zip> <edge.zip>
#
# 1. The standard zip holds project/ of this commit, byte for byte, less .gaskony (PKG_EXCLUDE in
#    tools/package.sh: a note of the container images, for the release tooling only).
# 2. The Edge zip is that with the tag provider's name and the title swapped (tools/edge-build.sh): every
#    line that differs is printed, and each file is checked to be nothing but the swap.
# Exit 1 if either is not so.
set -euo pipefail
std=$(realpath "$1"); edge=$(realpath "$2"); cd "$(dirname "${BASH_SOURCE[0]}")/.."
[ -z "$(git status --porcelain)" ] || { echo "zip-diff: the tree is not clean" >&2; exit 1; }
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; mkdir "$t/tree" "$t/std" "$t/edge" "$t/swap"; bad=0
git archive HEAD project | tar x -C "$t/tree" --strip-components=1; rm -rf "$t/tree/.gaskony"; unzip -q "$std" -d "$t/std"; unzip -q "$edge" -d "$t/edge"
echo "commit $(git rev-parse HEAD), tree clean"
sha256sum "$std" "$edge" | sed "s# .*/#  #"
if d=$(diff -r "$t/tree" "$t/std"); then echo "standard zip = project/ of the commit, less .gaskony: $(find "$t/std" -type f | wc -l) files, no difference"
else echo "standard zip differs from project/:"; echo "$d" | cut -c1-200 | sed "s#$t/##g"; bad=1; fi
cp -r "$t/std/." "$t/swap"; tools/edge-build.sh "$t/swap"
if d=$(diff -r "$t/swap" "$t/edge"); then echo "Edge zip = the standard zip after tools/edge-build.sh: $(find "$t/edge" -type f | wc -l) files, no difference"
else echo "Edge zip is not only the swap:"; echo "$d" | cut -c1-200 | sed "s#$t/##g"; bad=1; fi
echo; echo "Files that differ between the two zips, and in how many places the provider's name or the title does:"
python3 -I - "$t/std" "$t/edge" <<'P' || bad=1
import difflib, os, re, sys
a, b = sys.argv[1:3]
names = lambda r: sorted(os.path.relpath(os.path.join(d, f), r) for d, _, fs in os.walk(r) for f in fs)
if names(a) != names(b): sys.exit("the zips do not hold the same files")
bad = 0
for n in names(a):
    x, y = (open(os.path.join(r, n), "rb").read() for r in (a, b))
    if x == y: continue
    # The one sentence that says where the download goes differs by design.
    after = rb'"after": "[^"]*"'
    if n.endswith("/Setup/view.json"):
        print("  %-72s   1 x the download row says how the file goes in: %s" % (n, re.search(after, y).group().decode()))
        x, y = (re.sub(after, b"", v) for v in (x, y))
    # Word by word: what is taken out, and what is put in its place.
    tok = lambda s: re.findall(r"\w+|\W", s.decode("utf-8"))
    p, q = tok(x), tok(y); swaps = {}
    for op, i, j, k, l in difflib.SequenceMatcher(None, p, q, False).get_opcodes() if len(p) < 60000 else []:
        if op != "equal": key = ("".join(p[i:j]), "".join(q[k:l])); swaps[key] = swaps.get(key, 0) + 1
    if len(p) >= 60000:
        # Same line count, line by line.
        for u, v in zip(x.decode().split("\n"), y.decode().split("\n")):
            if u != v: swaps[("MachineDemo", "edge") if u.replace("[MachineDemo]", "[edge]") == v else (u[:80], v[:80])] = swaps.get(("MachineDemo", "edge"), 0) + 1
    known = {("MachineDemo", "edge"), ("", "(Edge) "), ("", " (Edge)"), ("", "(Edge)")}
    for (u, v), c in sorted(swaps.items()):
        ok = (u, v) in known; bad += not ok
        print("  %-72s %3d x %r -> %r%s" % (n, c, u, v, "" if ok else "   NOT THE SWAP"))
sys.exit(1 if bad else 0)
P
exit $bad
