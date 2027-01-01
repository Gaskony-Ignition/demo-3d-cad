#!/usr/bin/env python3
"""Build the small popups and the account control in every header.

  Machine/NotDone      an operator's press could not be carried out, and why
  Machine/RebuildTags  the warning in front of rebuilding every tag
  Machine/Account      who is signed in, and Sign out

The account control is the User block at the right of each header: "Sign in" when nobody
is, else the user's name. It is written into Machine/Overview and copied from there, so run
this before build_cell3d_view.py and build_cad_view.py, which copy it into theirs.

Idempotent. Run: python3 tools/build_popups.py
"""
import datetime
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
VIEWS = os.path.join(HERE, os.pardir, "project", "com.inductiveautomation.perspective", "views", "Machine")
INK, QUIET, LINE = "var(--md-ink-mid, #cdd6dd)", "var(--md-ink-quiet, #98a5b0)", "var(--md-line, #2c343d)"
SIGNED = "{session.props.auth.authenticated}"


def expr(e):
    return {"binding": {"type": "expr", "config": {"expression": e}}}


def script(code):
    return {"component": {"onActionPerformed": {"type": "script", "scope": "G", "config": {"script": code}}}}


def label(name, text, style=None, bound=None, basis="auto", grow=0):
    n = {"type": "ia.display.label", "meta": {"name": name}, "position": {"grow": grow, "shrink": 0, "basis": basis},
         "props": {"text": text, "style": dict({"fontSize": "13px", "color": INK, "whiteSpace": "normal",
                                                "lineHeight": "18px"}, **(style or {}))}}
    if bound:
        n["propConfig"] = {"props.text": bound}
    return n


def button(name, text, code, kind="plain"):
    colours = {"plain": ("var(--md-well, #262e36)", INK, "var(--md-line-soft, #38424c)"),
               "danger": ("var(--md-fault-bg-2, #2e1a1d)", "var(--md-fault-ink, #ff8d92)", "var(--md-fault-line, #c2444c)")}[kind]
    return {"type": "ia.input.button", "meta": {"name": name}, "position": {"grow": 0, "shrink": 0, "basis": "auto"},
            "props": {"text": text, "style": {"backgroundColor": colours[0], "color": colours[1], "border": "1px solid " + colours[2],
                                              "borderRadius": "7px", "fontWeight": "bold", "fontSize": "12.5px",
                                              "minHeight": "38px", "padding": "0 16px", "alignItems": "center"}},
            "events": script(code)}


def row(name, kids):
    return {"type": "ia.container.flex", "meta": {"name": name}, "position": {"grow": 0, "shrink": 0, "basis": "auto"},
            "props": {"direction": "row", "justify": "flex-end", "style": {"gap": "10px"}}, "children": kids}


def view(size, kids, custom=None, params=None):
    v = {"custom": custom or {}, "params": params or {}, "props": {"defaultSize": {"width": size[0], "height": size[1]}},
         "root": {"type": "ia.container.flex", "meta": {"name": "root"},
                  "props": {"direction": "column", "style": {"gap": "10px", "padding": "14px 16px", "overflow": "hidden",
                                                             "backgroundColor": "var(--md-panel, #1d232a)"}},
                  "children": kids}}
    if params:
        v["propConfig"] = dict(("params." + k, {"paramDirection": "input", "persistent": True}) for k in params)
    return v


def stamp(d, text):
    f = os.path.join(d, "view.json")
    if os.path.exists(f) and open(f, encoding="utf-8").read() == text:
        return False
    os.makedirs(d, exist_ok=True)
    open(f, "w", encoding="utf-8").write(text)
    json.dump({"scope": "G", "version": 1, "restricted": False, "overridable": True, "files": ["view.json"],
               "attributes": {"lastModification": {"actor": "external", "timestamp": datetime.datetime.now(
                   datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}}}, open(os.path.join(d, "resource.json"), "w"), indent=2)
    return True


POPUPS = {
    "NotDone": view((420, 210), [
        label("Why", "", {"fontSize": "14px", "lineHeight": "20px"}, expr("{view.params.why}"), grow=1),
        row("Buttons", [button("Setup", "Open Setup", "\tsystem.perspective.closePopup('notDone')\n\tsystem.perspective.navigate(page='/setup')\n"),
                        button("Close", "Close", "\tsystem.perspective.closePopup('notDone')\n")])], params={"why": ""}),
    "RebuildTags": view((460, 300), [
        label("Warning", "This writes every tag of the demo again, over whatever is there.",
              {"fontSize": "14px", "fontWeight": "bold", "lineHeight": "20px", "color": "var(--md-fault-ink, #ff8d92)"}),
        label("Lost", "Machine geometry you changed, counts and every other value go back to their defaults. A tag "
              "you pointed at a PLC becomes a memory tag again. There is no undo."),
        label("Instead", "RUN SETUP is the one to use after an upgrade: it adds what is missing and leaves the rest alone.",
              {"color": QUIET}),
        label("Reply", "", {}, expr("{view.custom.reply}"), grow=1),
        row("Buttons", [button("Rebuild", "Rebuild all tags", "\tMachineDemo.ui.rebuildTags(self.view.custom)\n", "danger"),
                        button("Close", "Close", "\tsystem.perspective.closePopup('rebuildTags')\n")])], custom={"reply": ""}),
    "Account": view((280, 190), [
        label("Name", "", {"fontSize": "15px", "fontWeight": "bold", "color": "var(--md-ink-max, #f2f6f8)", "whiteSpace": "nowrap",
                           "overflow": "hidden", "textOverflow": "ellipsis"},
              expr('if(len(trim(concat(coalesce({session.props.auth.user.firstName}, ""), " ", coalesce({session.props.auth.user.lastName}, "")))) > 0, '
                   'trim(concat(coalesce({session.props.auth.user.firstName}, ""), " ", coalesce({session.props.auth.user.lastName}, ""))), '
                   'coalesce({session.props.auth.user.userName}, ""))'), "20px"),
        label("UserName", "", {"color": QUIET}, expr('concat("User name: ", coalesce({session.props.auth.user.userName}, ""))'), "18px"),
        label("Roles", "", {"color": QUIET, "whiteSpace": "nowrap", "overflow": "hidden", "textOverflow": "ellipsis"},
              {"binding": {"type": "property", "config": {"path": "session.props.auth.user.roles"}, "transforms": [
                  {"type": "script", "code": "\treturn u\"Role: \" + MachineDemo.ui.accountRoles(value)"}]}}, "18px"),
        row("Buttons", [button("SignOut", "Sign out", "\tsystem.perspective.closePopup('account')\n\tsystem.perspective.logout()\n")])]),
}


def find(node, name):
    if node.get("meta", {}).get("name") == name:
        return node
    for c in node.get("children", []):
        hit = find(c, name)
        if hit:
            return hit
    return None


for name, v in POPUPS.items():
    print("%-12s %s" % (name, "written" if stamp(os.path.join(VIEWS, name), json.dumps(v, indent=2)) else "already correct"))

for name in ("Overview", "Manual", "Alarms", "Setup"):
    d = os.path.join(VIEWS, name)
    v = json.load(open(os.path.join(d, "view.json"), encoding="utf-8"))
    raw = open(os.path.join(d, "view.json"), encoding="utf-8").read()
    user = find(v["root"], "User")
    user["meta"]["tabIndex"] = 0
    user["props"]["style"]["cursor"] = "pointer"
    user["events"] = {"dom": {
        "onClick": {"type": "script", "scope": "G", "config": {"script": "\tMachineDemo.ui.account(self.session)"}},
        "onKeyDown": {"type": "script", "scope": "G", "config": {
            "script": "\tif event.key in ('Enter', ' '):\n\t\tMachineDemo.ui.account(self.session)"}}}}
    find(user, "Name")["propConfig"]["props.text"] = expr('if(%s, coalesce({session.props.auth.user.userName}, "Signed in"), "Sign in")' % SIGNED)
    if name == "Setup":
        r = find(find(v["root"], "Install"), "R")
        if not find(r, "Rebuild"):
            b = json.loads(json.dumps(find(r, "Reset")))
            b["meta"]["name"] = "Rebuild"
            b["props"]["text"] = "REBUILD TAGS"
            b["props"]["style"].update({"backgroundColor": "var(--neutral-30, #28313a)", "color": "var(--neutral-90, #dde4e9)"})
            b["props"]["style"].pop("borderColor", None)
            r["children"].append(b)
        find(r, "Rebuild")["events"] = script("\tsystem.perspective.openPopup('rebuildTags', 'Machine/RebuildTags', title='Rebuild all tags', modal=True,\n"
                                              "\t\tshowCloseIcon=True, draggable=False, resizable=False, viewportBound=True,\n"
                                              "\t\tposition={'width': 460, 'height': 300})\n")
        for b in r["children"]:
            b["props"]["style"].update({"padding": "0 4px", "fontSize": "13px"})
    print("%-12s %s" % (name, "written" if stamp(d, json.dumps(v, indent=2, ensure_ascii="\\u" in raw)) else "already correct"))
