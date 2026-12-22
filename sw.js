const CACHE_NAME = "agrosmart-v3";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./dashboard.html",
    "./soil.html",
    "./region.html",
    "./rotation.html",
    "./estimator.html",
    "./vegetables.html",
    "./fruits.html",
    "./flowers.html",
    "./js/lucide.min.js",
    "./manifest.json"
];

// INSTALL
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            await Promise.all(
                FILES_TO_CACHE.map(async (file) => {
                    try {
                        await cache.add(file);
                    } catch (error) {
                        console.log("File not cached:", file);
                    }
                })
            );
        })
    );

    self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((name) => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// FETCH
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request).then((response) => {
                if (response && response.status === 200) {
                    const responseCopy = response.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseCopy);
                    });
                }

                return response;
            });
        }).catch(() => {
            if (event.request.mode === "navigate") {
                return caches.match("./dashboard.html");
            }
        })
    );
});

