/* =========================================
   A.KRONA SERVICE WORKER
   File: service-worker.js
   Version: 1.0
========================================= */

const CACHE_NAME = "akrona-cache-v1";

const CORE_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./manifest.json"
];


/* =========================================
   INSTALL
========================================= */

self.addEventListener("install", event => {

    console.log("A.KRONA Service Worker: Installing");

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(async cache => {

                for (const file of CORE_FILES) {

                    try {

                        const response = await fetch(file);

                        if (response.ok) {
                            await cache.put(file, response);
                        }

                    } catch (error) {

                        console.warn(
                            "Could not cache:",
                            file
                        );

                    }

                }

            })

            .then(() => self.skipWaiting())

    );

});


/* =========================================
   ACTIVATE
========================================= */

self.addEventListener("activate", event => {

    console.log("A.KRONA Service Worker: Activated");

    event.waitUntil(

        caches.keys().then(cacheNames => {

            return Promise.all(

                cacheNames.map(cacheName => {

                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }

                })

            );

        }).then(() => self.clients.claim())

    );

});


/* =========================================
   FETCH
========================================= */

self.addEventListener("fetch", event => {

    const request = event.request;

    // Only handle GET requests.
    if (request.method !== "GET") {
        return;
    }

    const requestURL = new URL(request.url);

    // Do not cache external websites or services.
    if (requestURL.origin !== self.location.origin) {
        return;
    }

    // Network-first for page navigation.
    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request)

                .then(response => {

                    const copy = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(request, copy);
                        });

                    return response;

                })

                .catch(async () => {

                    const cachedPage = await caches.match(request);

                    return cachedPage ||
                        await caches.match("./index.html");

                })

        );

        return;
    }


    // Cache-first for other same-origin resources.
    event.respondWith(

        caches.match(request).then(cachedResponse => {

            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then(response => {

                if (
                    response &&
                    response.ok &&
                    response.type === "basic"
                ) {

                    const copy = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(request, copy);
                        });

                }

                return response;

            });

        })

    );

});


/* =========================================
   BACKGROUND MESSAGE HANDLING
========================================= */

self.addEventListener("message", event => {

    if (event.data === "SKIP_WAITING") {
        self.skipWaiting();
    }

});


console.log("A.KRONA Service Worker Loaded");
