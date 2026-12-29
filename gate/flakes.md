# Flakes

One failure in the final runs that could not be made to happen again.

**RUN SETUP left the alarm journal's name empty.** Once in about 20 first runs on new gateways, at the start of the
`look` suite on commit `b66ebf7`:

```text
FAIL  one press of RUN SETUP and every row is green: every row green: not within 40 s (last: "Line/JournalName reads '', not 'MachineDemo' - the Alarms screen binds its journal table to it")
```

It is the fault the comparison of the two reworks saw on `claude/visuals-opus` ("Run setup had to be pressed
twice"); main has the same code.

What was tried, none of which brought it back: 7 more first runs with the write and its read-back logged (each
time written `Good` and read back right); the tag provider reloaded 0, 0.1, 1 and 3 s after the write; 50 rounds of
writing the tags and then the name with 0 to 200 ms between them.

What is known: nothing in the project writes an empty name. The only place `''` could come from was the tag's own
configuration, which Setup wrote with `''` and filled in with a separate write three steps later. **Setup now
puts the name in the configuration itself**, so whatever puts a tag back to its configured value puts back the right
one. `tools/test/suite-setup.js` checks the configured value on every fresh gateway, and fails without the change
(`gate/breaks.md`, "setup"). What set the tag back was not found.
