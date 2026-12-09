const done = async (event, result) => {
  const cache = await caches.open('war-uploader-background');
  await cache.put(
    '/__war-upload/' + encodeURIComponent(event.registration.id),
    new Response(JSON.stringify({ result })),
  );
};
self.addEventListener('backgroundfetchsuccess', (e) =>
  e.waitUntil(done(e, 'success')),
);
self.addEventListener('backgroundfetchfail', (e) =>
  e.waitUntil(done(e, 'failure')),
);
