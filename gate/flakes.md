# Flakes

**A press on JOG that started nothing**, in `operator` on commit `57cb1d5`:

```text
FAIL  jog: held it moves, let go it stops, both ways: tag Robot/JogUp = true: not within 20 s (last: "Robot/JogUp is false")
```

Found and fixed. The pointer left JOG - and pressed JOG + a few milliseconds later. Perspective runs the two scripts side by side, and when
"left" came last it ended the jog that the press had just started. On a gateway slowed to half a processor 23 of 40 such presses were lost. A
pointer that only leaves a button now ends no jog but that button's own; letting go still ends any.

**The HD pages were not ready in a minute**, in `look` on commit `c7511d9`:

```text
cell3d-look: page.waitForFunction: Timeout 60000ms exceeded.
```

The limit was near all along. Without a graphics card one HD frame at 1920x1080 takes some 20 s, and two pages open side by side: measured with
nothing else on the machine, the second was ready after 46 s. That day two suites beside it were killing and starting gateways. Where things are does
not depend on painting them, and the check had switched painting off as soon as the page was ready; it now does so before the page opens, and
paints at the end as before.

**A press on JOG just after a gateway had started again**, in `plc` on commit `1766cbd`, two tests:

```text
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false")
```

The killed jog had been ended as it should; it is the jog after it that did not start. Found with the gateway writing down each press: `press JogUp ...
enabled False`. A page is drawn with its buttons live before the gateway's first word on them comes. On a gateway that has just started that takes
up to 0.8 s, seen in 8 of 13 pages opened: enabled, greyed out, enabled. The gateway refuses a press in that moment, which is right; the
test took the first look for the answer. It now wants the page to say that motion is permitted, and the button live in eight looks running.

**A popup that gave an earlier reason**, in `plc-edge` on commit `1766cbd`:

```text
FAIL  the machine's size, set by the PLC, is shown and not written: locator.waitFor: Timeout 30000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('comes from somewhere else') to be visible
```

The popup was there and said that the simulation is off, which was the answer to a press two tests before. That test left its popup open, and on Edge
the next one loads its page in the same session. Measured on a standard gateway: a page loaded again with the popup open shows the right
reason in the next one for 13 s, and the old reason from 15 s on. It is the same timer of Perspective as below: it keeps the view of a popup that was never closed. The
test now closes its popup.

**A test gateway whose project never answered: not explained.** Once in 18 suites, `routes` on commit `311b32e`, before any test of it ran:

```text
gateway: not running the project after 120 s
```

What was printed after it was the end of a stack trace in the gateway's web server, without its first line, so the cause is not known. Five
gateways were running at that moment, two of them starting. One thing was seen that could do it, on another gateway: `Parse Error in doTrace
script. RuntimeError: dictionary changed size during iteration`, logged by Ignition as it loaded the project's web scripts. The same
in `doGet` would leave the page without answers. In the restarts made to find it, 8 with 1.21.0 and 18 with 1.20.4, neither came back.
`tools/test/gateway.sh` now prints the errors themselves and what the route answers, and the two suites that start a second gateway
no longer run at the same time.

**A jog that did not start on Edge**, once, in `plc-edge` on commit `311b32e`:

```text
FAIL  jog ends when its page is left, and when it is closed: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false")
```

Found and fixed. The test before it lets the button go and loads the page again at once. Now and then, 1 time in 30, that
release is never sent, and a page that is loaded again keeps its id: the gateway took its jog for one that was still held, and the next
press ended it and started nothing. A jog now belongs to the connection it was started on, and ends within a second when the page
is loaded again; 0 of 30 after that. "jog ends when its page is loaded again" in `tools/test/suite-plc.js` loses the release on
purpose.

**A press on Edge that never arrived**, once, in the `upgrade-1204-edge` suite on commit `ffdad07`, and in 2 of 12 runs made to find it:

```text
FAIL  after it the buttons work, and the line fills a pallet to the user's four layers: tag Line/Mode = Manual: not within 20 s (last: "Line/Mode is Auto")
```

The browser sent the press of TAKE MANUAL, and the gateway's log says what became of it:

```text
[p.ClientSession] View 'Machine/Manual@C' restarted but missing from session.
[p.ClientSession] Received event for missing view "Machine/Manual@C"
```

Perspective forgets a view about 15 s after its page was left. When the same session loads a view of the same name by its address at that
moment, the new one is forgotten too: the page looks alive and no press on it arrives. Edge has one session, so there the suites load
page after page in it. Shown by leaving Manual for 13 to 16.5 s and loading it again, on both versions: 9 of 50 views gone with the
published 1.20.4, 7 of 50 with 1.21.0, all of them between 14.6 and 15.3 s. It is Ignition 8.3.10's own, and loading the page again
mends it. No suite now loads a page by address 11 to 19 s after it was left (`tools/verify/ready.js`).

The `scroll` suite met what is very likely the same on commit `adc2918`, before it kept away from that moment too. It comes back to the 3D
page after five others, some 15 s later, and the Geometry button it pressed did nothing. The gateway's log was not kept, so this one is
concluded from the times and not seen:

```text
locator.waitFor: Timeout 30000ms exceeded.
  - waiting for getByText('Case (mm)').first() to be visible
    34 × locator resolved to hidden <span>Case (mm)</span>
```

**The HD status ring was counted two pixels short**, once, in the `colours` suite on commit `771623f`:

```text
3D hd: the running ring should be drawn #46d07c; 98 pixels are
```

The colour was right and the check wanted 100 pixels of it. The ring is three pixels thick on the screen, and nearly all of them are
blended with what is behind. Measured in HD: 108 exact pixels on one opening of the page and 98 on the next, whatever
the arm was doing; moving the ring 2 mm gives 93, and 10 mm gives 66. The camera eases to rest frame by frame and does not stop on
the same millimetre each time. The check now makes the ring a band six times as deep, as it already did with the
light beams, which gives 686 to 1410, and wants 300. `breaks.md` on the candidate branch, "page", shows it failing on a wrong colour.

**The camera was looked at in mid-swing**, once, in the `look` suite on commit `31ea087`:

```text
hd dark-cool 1366x640: from behind (x -1.2) the racking is in the way
```

The swing ends at x -7. The check took the camera for parked when two looks 0.4 s apart agreed, and on a busy machine without a graphics
card the page can draw no frame in that time. Shown by withholding the page's frames for a second during the swing: the old check then
failed on three pages of four (x -5.0, -5.0 and -4.5), the new one passed. It now wants ten frames that were drawn, and the 0.4 s as well.
"racking" in `breaks.md` on the candidate branch shows the check failing on a racking that does stay.

**RUN SETUP left the alarm journal's name empty**, about once in twenty first runs on a new gateway, in 1.19.3 and
1.20.0. The cause is found and fixed.

Setup was run on fresh gateways, one after the other, with every script that can write `Line/JournalName` and every change
of the tag logged: who, when and what value. It was set to run 100 times and was stopped at start 20, where the fault
came. (An earlier start 7 is not counted: its gateway was removed while it was starting.)

```text
13:07:35.521  CONFIGURE root, JournalName configured ''   RUN SETUP
13:07:35.573  EVENT  None -> ''  initial=True
13:07:35.689  CONFIGURE returned
13:07:35.886  WRITE JournalName 'MachineDemo'             RUN SETUP
13:07:35.914  EVENT  None -> ''  initial=True
13:07:35.922  WRITE returned Bad_NotFound, reads ''
```

- **Nothing writes an empty name.** Setup makes the one write there is.
- The gateway initialised the new tag a second time, 0.2 s after `system.tag.configure` had returned, and refused the write
  that landed in between. Setup did not look at the answer, and reported the name as written.
- The second initialising came 0.25 to 0.31 s after the first call returned, when it came. In the 19 good starts the write was
  1.2 s after it, in the bad one 0.2 s.

**Fixed twice over.** The name is in the tag's configuration, so a new gateway needs no write. Where a write is needed, Setup
looks at the answer, tries again for five seconds, and reports the row as failed if it stays refused.
`tools/test/suite-setup.js` checks the first on every fresh gateway and `suite-routes.js` "setup keeps at a write" the second;
both are shown to fail without the change in `breaks.md`, "setup" and "refused".

The upgrade suite met the same fault once, in its starting point: the published 1.19.3 did not go green after its own RUN SETUP. On
fresh 1.19.3 gateways the twelfth ended so: `journal: Line/JournalName reads '', not 'MachineDemo'`. The suite now starts from
that state every time, and RUN SETUP of the new version has to mend it.
