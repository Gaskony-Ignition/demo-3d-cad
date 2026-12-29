# Flakes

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
