---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-form adds `fields[path].dependsOn` and `revalidateDependents`: dependent fields are checked again,
through chains, and circles are reported.
