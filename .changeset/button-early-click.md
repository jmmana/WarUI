---
'@warlockcode/warui': patch
---

`war-button`: a click made before the button's activation code arrives is no longer lost (a
regression since 2.0.0). A submit, reset or link button holds it and repeats it once; any other
button lets it through and runs its activation afterwards, once for each click. A link that is
already rendered is left to the browser, modifiers included. If the code fails to load or does not
arrive in 10 seconds, the browser's own action happens, unless the button has to confirm first.
Nothing happens if the button is disabled, loading or removed by then.
