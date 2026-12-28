# What the server should answer to a war-form

A form that works before and after its script has two paths to the same
endpoint. Write it as a real form: `action`, `method`, a `name` on every field
and the native checks (`required`, `type`, `minlength`).

## Without JavaScript: the browser posts

This is the path when scripts are off, and when the form is sent before
`war-form` is on the page. The body is `application/x-www-form-urlencoded`, or
`multipart/form-data` when the form says so (files need it). Answer with HTML.

| Case | Answer |
| --- | --- |
| Saved | `303 See Other` to a page that says so. A reload then posts nothing again. |
| A value is refused | `422` with the same page: the values filled in and each message next to its field. |
| Not signed in, or a stale token | The status of the case, with a page that says what to do. |

- Check everything again on the server: the checks of the page can be skipped.
- Put each message in the markup, linked with `aria-describedby`, and set
  `aria-invalid="true"` on the field.
- Do not send a password back in the page.
- Add your anti-forgery token as a hidden field.
- With `nameSerialization="bracket"`, fields that war-form renders for its own
  widgets post `user.name` as `user[name]`. Name your own fields the way your
  server reads them.

## With JavaScript: `onSubmit` sends

Once the form code runs, the browser does not navigate. `onSubmit` makes the
request, in any format, and says what happened:

```js
form.onSubmit = async (values, { signal }) => {
  const response = await fetch('/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(values),
    signal,
  });
  if (response.ok) return response.json();
  if (response.status === 422) return response.json();
  throw Object.assign(new Error('The send failed'), {
    status: response.status,
  });
};
```

| Case | What `onSubmit` does | What the form does |
| --- | --- | --- |
| Saved | returns anything with no messages | `success`; the value is `submitResult` |
| Values refused | returns or throws `{ errors }` or `{ fieldErrors }` | shows each message on its field |
| Anything else | throws | `error`; the values stay and it can be sent again |

Messages come as a map or as a list. The path `""` is for the whole form.

```json
{ "errors": { "email": "Already subscribed", "": "Nothing was saved" } }
```

```json
{ "errors": [{ "path": "address.city", "message": "Unknown city" }] }
```

A refusal with messages is never retried by `retryPolicy`.

## One endpoint for both

Read `Accept`: answer JSON when it asks for `application/json`, and the
redirect or the page when it does not.

A redirect is not a result for a script: `fetch` follows it and gets the page.
Answer the script with `200` and JSON, or with `201`, not with `303`.
