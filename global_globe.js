/**
 * ATA-TECH Interactive 3D Global Network Globe
 * Zero-dependency HiDPI HTML5 Canvas 3D orthographic/perspective globe
 * with animated great-circle logistics arcs, pulsing hub beacons,
 * drag-to-rotate with inertia, and fullscreen interactive modal.
 */
(function () {
    'use strict';

    // =========================================================================
    // 1. GLOBAL NETWORK HUBS & ROUTES (Matching ATA-TECH Global Network Map)
    // =========================================================================
    var HUBS = [
        {
            id: 'korea',
            label: 'Korea(한국)',
            en: 'Korea (HQ)',
            lat: 37.3,
            lon: 127.1,
            primary: true,
            color: '#38bdf8',
            glow: 'rgba(56, 189, 248, 0.95)',
            role: 'HQ & R&D Center'
        },
        {
            id: 'china',
            label: '중국지사(제조사)',
            en: 'China JV (Mfg)',
            lat: 31.2,
            lon: 118.8,
            primary: true,
            color: '#34d399',
            glow: 'rgba(52, 211, 153, 0.95)',
            role: 'Smart Manufacturing Base'
        },
        {
            id: 'sea',
            label: 'Southeast Asia(동남아시아)',
            en: 'Southeast Asia',
            lat: 13.7,
            lon: 101.5,
            primary: false,
            color: '#2dd4bf',
            glow: 'rgba(45, 212, 191, 0.85)',
            role: 'Logistics Network'
        },
        {
            id: 'australia',
            label: 'Australia(호주)',
            en: 'Australia',
            lat: -25.3,
            lon: 133.8,
            primary: false,
            color: '#2dd4bf',
            glow: 'rgba(45, 212, 191, 0.85)',
            role: 'Oceania Hub'
        },
        {
            id: 'america',
            label: 'America(미국)',
            en: 'America',
            lat: 38.9,
            lon: -98.5,
            primary: false,
            color: '#34d399',
            glow: 'rgba(52, 211, 153, 0.9)',
            role: 'North America Hub'
        },
        {
            id: 'russia',
            label: 'Russia(러시아)',
            en: 'Russia',
            lat: 60.5,
            lon: 78.0,
            primary: false,
            color: '#5eead4',
            glow: 'rgba(94, 234, 212, 0.85)',
            role: 'Eurasia Hub'
        },
        {
            id: 'germany',
            label: 'Germany(독일)',
            en: 'Germany',
            lat: 51.2,
            lon: 10.4,
            primary: false,
            color: '#34d399',
            glow: 'rgba(52, 211, 153, 0.9)',
            role: 'Europe Hub'
        },
        {
            id: 'egypt',
            label: 'Egypt(이집트)',
            en: 'Egypt',
            lat: 26.8,
            lon: 30.8,
            primary: false,
            color: '#2dd4bf',
            glow: 'rgba(45, 212, 191, 0.85)',
            role: 'MENA Gateway'
        },
        {
            id: 'yemen',
            label: 'Yemen(예멘)',
            en: 'Yemen',
            lat: 15.6,
            lon: 48.5,
            primary: false,
            color: '#2dd4bf',
            glow: 'rgba(45, 212, 191, 0.85)',
            role: 'Middle East Hub'
        },
        {
            id: 'africa',
            label: 'Africa(아프리카)',
            en: 'Africa',
            lat: 2.0,
            lon: 21.0,
            primary: false,
            color: '#10b981',
            glow: 'rgba(16, 185, 129, 0.85)',
            role: 'Africa Network'
        }
    ];

    var ROUTES = [
        { from: 'korea', to: 'china', speed: 0.42, phase: 0.0, color: '#38bdf8' },
        { from: 'korea', to: 'america', speed: 0.24, phase: 0.15, color: '#38bdf8' },
        { from: 'korea', to: 'germany', speed: 0.22, phase: 0.35, color: '#38bdf8' },
        { from: 'korea', to: 'russia', speed: 0.28, phase: 0.52, color: '#5eead4' },
        { from: 'korea', to: 'australia', speed: 0.26, phase: 0.71, color: '#38bdf8' },
        { from: 'korea', to: 'sea', speed: 0.35, phase: 0.25, color: '#2dd4bf' },
        { from: 'china', to: 'america', speed: 0.21, phase: 0.62, color: '#34d399' },
        { from: 'china', to: 'germany', speed: 0.23, phase: 0.84, color: '#34d399' },
        { from: 'china', to: 'egypt', speed: 0.27, phase: 0.11, color: '#2dd4bf' },
        { from: 'china', to: 'yemen', speed: 0.29, phase: 0.45, color: '#2dd4bf' },
        { from: 'china', to: 'africa', speed: 0.22, phase: 0.77, color: '#10b981' },
        { from: 'china', to: 'australia', speed: 0.25, phase: 0.33, color: '#34d399' },
        { from: 'china', to: 'sea', speed: 0.38, phase: 0.58, color: '#34d399' },
        { from: 'germany', to: 'america', speed: 0.24, phase: 0.90, color: '#38bdf8' }
    ];

    // =========================================================================
    // 2. SIMPLIFIED WORLD CONTINENT POLYGONS ([lon, lat] degrees)
    // =========================================================================
    var LAND_POLYGONS = [
        // North America
        {
            highlight: true,
            pts: [
                [-168, 66], [-162, 70], [-141, 70], [-128, 70], [-115, 68], [-95, 68],
                [-82, 64], [-78, 53], [-64, 60], [-56, 52], [-60, 46], [-67, 45],
                [-71, 41], [-75, 36], [-81, 31], [-80, 25], [-83, 29], [-90, 29],
                [-97, 26], [-96, 19], [-88, 21], [-83, 15], [-84, 10], [-79, 9],
                [-83, 8], [-87, 13], [-93, 15], [-105, 19], [-110, 24], [-114, 31],
                [-118, 33], [-123, 38], [-125, 48], [-132, 54], [-140, 60], [-152, 60],
                [-162, 55], [-166, 60]
            ]
        },
        // Greenland
        {
            highlight: false,
            pts: [
                [-44, 60], [-52, 64], [-55, 72], [-68, 77], [-46, 82], [-22, 81],
                [-18, 73], [-32, 66]
            ]
        },
        // South America
        {
            highlight: false,
            pts: [
                [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
                [-41, -22], [-48, -26], [-53, -34], [-63, -40], [-66, -50], [-69, -55],
                [-74, -52], [-73, -40], [-71, -30], [-71, -18], [-81, -5], [-80, 2]
            ]
        },
        // Eurasia (Mainland)
        {
            highlight: true,
            pts: [
                [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
                [5, 61], [12, 66], [20, 70], [30, 70], [42, 67], [58, 70], [72, 73],
                [104, 77], [135, 72], [168, 68], [178, 65], [163, 60], [160, 52],
                [142, 54], [136, 44], [130, 41], [129, 35], [126, 35], [126, 38],
                [122, 40], [118, 39], [122, 37], [120, 32], [122, 28], [115, 22],
                [108, 21], [109, 12], [104, 10], [100, 13], [103, 2], [99, 8],
                [97, 16], [90, 22], [85, 19], [80, 13], [77, 8], [73, 18], [68, 24],
                [61, 25], [56, 26], [49, 29], [52, 24], [59, 22], [53, 16], [44, 13],
                [39, 21], [35, 29], [36, 36], [27, 37], [26, 41], [23, 38], [19, 41],
                [14, 45], [16, 41], [12, 42], [9, 44], [3, 43], [-1, 37], [-6, 36]
            ]
        },
        // UK & Ireland
        {
            highlight: false,
            pts: [[-6, 50], [-5, 55], [-3, 58], [1, 53], [1, 51]]
        },
        // Africa
        {
            highlight: true,
            pts: [
                [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31], [38, 21],
                [43, 12], [51, 12], [45, 2], [40, -5], [40, -15], [35, -24],
                [28, -33], [19, -35], [15, -26], [12, -16], [12, -6], [9, 4],
                [2, 6], [-8, 5], [-16, 12], [-17, 16], [-15, 24], [-10, 31]
            ]
        },
        // Madagascar
        {
            highlight: false,
            pts: [[44, -25], [47, -25], [50, -15], [48, -13], [44, -18]]
        },
        // Japan
        {
            highlight: false,
            pts: [[130, 32], [136, 34], [141, 36], [142, 41], [145, 44], [140, 42], [137, 37], [131, 34]]
        },
        // Taiwan
        {
            highlight: false,
            pts: [[120.2, 22.0], [121.6, 22.5], [121.9, 25.1], [120.8, 24.8]]
        },
        // Philippines
        {
            highlight: true,
            pts: [[120, 18], [123, 14], [126, 7], [122, 8], [120, 14]]
        },
        // Sumatra & Java
        {
            highlight: true,
            pts: [[95, 5], [100, 1], [105, -6], [114, -8], [112, -7], [104, -5], [97, 2]]
        },
        // Borneo
        {
            highlight: true,
            pts: [[109, 1], [115, 6], [119, 4], [116, -3], [111, -3]]
        },
        // Papua New Guinea
        {
            highlight: false,
            pts: [[132, -2], [141, -3], [150, -10], [142, -8], [135, -5]]
        },
        // Australia
        {
            highlight: true,
            pts: [
                [114, -22], [122, -17], [130, -12], [136, -12], [142, -11],
                [146, -18], [153, -27], [150, -37], [141, -38], [136, -35],
                [128, -32], [116, -34], [113, -27]
            ]
        },
        // New Zealand
        {
            highlight: false,
            pts: [[167, -46], [172, -42], [178, -37], [174, -36], [170, -43]]
        }
    ];

    // =========================================================================
    // 3. MATH HELPERS (Spherical -> 3D Cartesian -> Rotated Projection)
    // =========================================================================
    var DEG2RAD = Math.PI / 180;

    function latLonToVec3(lat, lon) {
        var phi = lat * DEG2RAD;
        var lam = lon * DEG2RAD;
        var cosPhi = Math.cos(phi);
        return {
            x: cosPhi * Math.sin(lam),
            y: Math.sin(phi),
            z: cosPhi * Math.cos(lam)
        };
    }

    function rotateVec3(v, rotY, rotX) {
        // Rotate around Y axis (longitude spin)
        var cosY = Math.cos(rotY);
        var sinY = Math.sin(rotY);
        var x1 = v.x * cosY + v.z * sinY;
        var z1 = -v.x * sinY + v.z * cosY;
        var y1 = v.y;

        // Rotate around X axis (latitude tilt)
        var cosX = Math.cos(rotX);
        var sinX = Math.sin(rotX);
        var y2 = y1 * cosX - z1 * sinX;
        var z2 = y1 * sinX + z1 * cosX;

        return { x: x1, y: y2, z: z2 };
    }

    function slerpVec3(a, b, t) {
        var dot = a.x * b.x + a.y * b.y + a.z * b.z;
        dot = Math.max(-1, Math.min(1, dot));
        var theta = Math.acos(dot);
        if (theta < 0.0001) {
            return { x: a.x, y: a.y, z: a.z };
        }
        var sinTheta = Math.sin(theta);
        var w1 = Math.sin((1 - t) * theta) / sinTheta;
        var w2 = Math.sin(t * theta) / sinTheta;
        return {
            x: a.x * w1 + b.x * w2,
            y: a.y * w1 + b.y * w2,
            z: a.z * w1 + b.z * w2
        };
    }

    // Precompute 3D vectors for polygons & hubs & arcs
    var PRECOMPUTED_LAND = LAND_POLYGONS.map(function (poly) {
        return {
            highlight: poly.highlight,
            vecs: poly.pts.map(function (p) {
                return latLonToVec3(p[1], p[0]);
            })
        };
    });

    var HUB_MAP = {};
    HUBS.forEach(function (h) {
        h.vec = latLonToVec3(h.lat, h.lon);
        HUB_MAP[h.id] = h;
    });

    var PRECOMPUTED_ROUTES = ROUTES.map(function (r) {
        var a = HUB_MAP[r.from].vec;
        var b = HUB_MAP[r.to].vec;
        var dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
        var angle = Math.acos(dot);
        var maxLift = 0.08 + (angle / Math.PI) * 0.24;
        var steps = 36;
        var pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps;
            var p = slerpVec3(a, b, t);
            var lift = 1 + Math.sin(t * Math.PI) * maxLift;
            pts.push({ x: p.x * lift, y: p.y * lift, z: p.z * lift });
        }
        return {
            from: r.from,
            to: r.to,
            speed: r.speed,
            phase: r.phase,
            color: r.color,
            pts: pts
        };
    });

    // Generate deterministic starfield
    function createStars(count) {
        var stars = [];
        var seed = 1337;
        function rand() {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        }
        for (var i = 0; i < count; i++) {
            stars.push({
                x: rand(),
                y: rand(),
                r: 0.4 + rand() * 1.2,
                a: 0.2 + rand() * 0.65,
                twinkle: 0.5 + rand() * 2.5,
                phase: rand() * Math.PI * 2
            });
        }
        return stars;
    }

    var STARS = createStars(90);

    // =========================================================================
    // 4. GLOBE INSTANCE CLASS
    // =========================================================================
    function GlobeInstance(canvas, options) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.options = options || {};
        this.isModal = !!this.options.isModal;

        // Start centered on East Asia (Korea / China)
        this.rotY = -115 * DEG2RAD;
        this.rotX = 24 * DEG2RAD;
        this.velY = 0;
        this.velX = 0;
        this.autoRotateSpeed = this.options.autoRotateSpeed || 0.0028;
        this.paused = false;

        // Smooth focus target
        this.targetRotY = null;
        this.targetRotX = null;

        // Pointer interaction state
        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.hoverHubId = null;

        this.width = 0;
        this.height = 0;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.rafId = null;
        this.startTime = performance.now();
        this.visible = true;

        this._bindEvents();
        this.resize();
        this.start();
    }

    GlobeInstance.prototype.resize = function () {
        var rect = this.canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = Math.round(rect.width * this.dpr);
        this.canvas.height = Math.round(rect.height * this.dpr);
    };

    GlobeInstance.prototype.focusHub = function (hubId) {
        var hub = HUB_MAP[hubId];
        if (!hub) return;
        this.targetRotY = -hub.lon * DEG2RAD;
        this.targetRotX = Math.max(-0.9, Math.min(0.9, hub.lat * DEG2RAD));
        this.velY = 0;
        this.velX = 0;
    };

    GlobeInstance.prototype.togglePause = function () {
        this.paused = !this.paused;
        return this.paused;
    };

    GlobeInstance.prototype._bindEvents = function () {
        var self = this;
        var el = this.canvas;

        function onDown(clientX, clientY) {
            self.dragging = true;
            self.lastX = clientX;
            self.lastY = clientY;
            self.velY = 0;
            self.velX = 0;
            self.targetRotY = null;
            self.targetRotX = null;
            el.style.cursor = 'grabbing';
        }

        function onMove(clientX, clientY) {
            if (!self.dragging) {
                self._updateHover(clientX, clientY);
                return;
            }
            var dx = clientX - self.lastX;
            var dy = clientY - self.lastY;
            self.lastX = clientX;
            self.lastY = clientY;

            var sens = 0.0065;
            self.rotY += dx * sens;
            self.rotX = Math.max(-1.05, Math.min(1.05, self.rotX + dy * sens));
            self.velY = dx * sens * 0.45;
            self.velX = dy * sens * 0.45;
        }

        function onUp() {
            if (!self.dragging) return;
            self.dragging = false;
            el.style.cursor = 'grab';
        }

        el.style.cursor = 'grab';

        el.addEventListener('mousedown', function (e) {
            if (e.button !== 0) return;
            onDown(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', function (e) {
            if (self.dragging) {
                onMove(e.clientX, e.clientY);
            }
        });
        el.addEventListener('mousemove', function (e) {
            if (!self.dragging) {
                onMove(e.clientX, e.clientY);
            }
        });
        el.addEventListener('mouseleave', function () {
            self.hoverHubId = null;
        });
        window.addEventListener('mouseup', onUp);

        el.addEventListener('touchstart', function (e) {
            if (e.touches.length === 1) {
                onDown(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });
        el.addEventListener('touchmove', function (e) {
            if (e.touches.length === 1 && self.dragging) {
                onMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });
        window.addEventListener('touchend', onUp);

        if (typeof ResizeObserver !== 'undefined') {
            this._ro = new ResizeObserver(function () {
                self.resize();
            });
            this._ro.observe(el);
        } else {
            window.addEventListener('resize', function () { self.resize(); });
        }

        if (typeof IntersectionObserver !== 'undefined') {
            this._io = new IntersectionObserver(function (entries) {
                if (entries[0]) {
                    self.visible = entries[0].isIntersecting;
                }
            }, { threshold: 0.02 });
            this._io.observe(el);
        }
    };

    GlobeInstance.prototype._updateHover = function (clientX, clientY) {
        if (!this.width || !this.height) return;
        var rect = this.canvas.getBoundingClientRect();
        var mx = clientX - rect.left;
        var my = clientY - rect.top;
        var cx = this.width * 0.5;
        var cy = this.height * (this.isModal ? 0.5 : 0.54);
        var radius = Math.min(this.width, this.height) * (this.isModal ? 0.39 : 0.37);

        var closest = null;
        var minDist = 26;
        for (var i = 0; i < HUBS.length; i++) {
            var h = HUBS[i];
            var rv = rotateVec3(h.vec, this.rotY, this.rotX);
            if (rv.z < 0.05) continue;
            var sx = cx + rv.x * radius;
            var sy = cy - rv.y * radius;
            var d = Math.hypot(mx - sx, my - sy);
            if (d < minDist) {
                minDist = d;
                closest = h.id;
            }
        }
        this.hoverHubId = closest;
    };

    GlobeInstance.prototype.start = function () {
        if (this.rafId) return;
        var self = this;
        function loop(now) {
            self.rafId = requestAnimationFrame(loop);
            // Skip work if hidden or collapsed
            if (!self.visible || self.canvas.offsetParent === null) return;
            if (self.width < 10 || self.height < 10) {
                self.resize();
                if (self.width < 10) return;
            }
            self.update(now);
            self.render(now);
        }
        this.rafId = requestAnimationFrame(loop);
    };

    GlobeInstance.prototype.stop = function () {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    };

    GlobeInstance.prototype.update = function () {
        if (this.dragging) return;

        if (this.targetRotY !== null && this.targetRotX !== null) {
            // Shortest angular distance for rotY
            var diffY = this.targetRotY - this.rotY;
            while (diffY > Math.PI) diffY -= Math.PI * 2;
            while (diffY < -Math.PI) diffY += Math.PI * 2;
            var diffX = this.targetRotX - this.rotX;

            this.rotY += diffY * 0.09;
            this.rotX += diffX * 0.09;
            if (Math.abs(diffY) < 0.004 && Math.abs(diffX) < 0.004) {
                this.targetRotY = null;
                this.targetRotX = null;
            }
            return;
        }

        // Apply drag inertia
        if (Math.abs(this.velY) > 0.0002 || Math.abs(this.velX) > 0.0002) {
            this.rotY += this.velY;
            this.rotX = Math.max(-1.05, Math.min(1.05, this.rotX + this.velX));
            this.velY *= 0.93;
            this.velX *= 0.93;
        } else if (!this.paused && !this.hoverHubId) {
            this.rotY -= this.autoRotateSpeed;
        }
    };

    GlobeInstance.prototype.render = function (now) {
        var ctx = this.ctx;
        var w = this.width;
        var h = this.height;
        var t = Math.max(0, (now - this.startTime) * 0.001);

        ctx.save();
        ctx.scale(this.dpr, this.dpr);

        // 1. Deep Space Navy Background
        var bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
        bgGrad.addColorStop(0, '#07213e');
        bgGrad.addColorStop(0.55, '#041226');
        bgGrad.addColorStop(1, '#020814');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // 2. Subtle Starfield
        for (var s = 0; s < STARS.length; s++) {
            var st = STARS[s];
            var alpha = st.a * (0.65 + 0.35 * Math.sin(t * st.twinkle + st.phase));
            ctx.fillStyle = 'rgba(186, 230, 253, ' + alpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
            ctx.fill();
        }

        var cx = w * 0.5;
        var cy = h * (this.isModal ? 0.5 : 0.55);
        var radius = Math.min(w, h) * (this.isModal ? 0.39 : 0.37);

        // 3. Outer Atmospheric Glow Halo
        var haloGrad = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.28);
        haloGrad.addColorStop(0, 'rgba(14, 165, 233, 0.34)');
        haloGrad.addColorStop(0.45, 'rgba(16, 185, 129, 0.14)');
        haloGrad.addColorStop(1, 'rgba(2, 8, 20, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
        ctx.fill();

        // 4. Globe Base Sphere (3D Ocean Shading)
        var sphereGrad = ctx.createRadialGradient(
            cx - radius * 0.32,
            cy - radius * 0.32,
            radius * 0.08,
            cx,
            cy,
            radius
        );
        sphereGrad.addColorStop(0, '#0f3a60');
        sphereGrad.addColorStop(0.45, '#072240');
        sphereGrad.addColorStop(0.85, '#041428');
        sphereGrad.addColorStop(1, '#020b18');

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = sphereGrad;
        ctx.fill();
        ctx.clip();

        // 5. Latitude / Longitude Graticule (Subtle 3D Wireframe)
        this._drawGraticule(ctx, cx, cy, radius);

        // 6. Continents (Back-side faint silhouette + Front-side glowing emerald/teal)
        this._drawContinents(ctx, cx, cy, radius);

        // 7. Inner Atmosphere Rim Specular
        var rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.78, cx, cy, radius);
        rimGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        rimGrad.addColorStop(0.85, 'rgba(56, 189, 248, 0.12)');
        rimGrad.addColorStop(1, 'rgba(56, 189, 248, 0.45)');
        ctx.fillStyle = rimGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        ctx.restore();

        // Crisp outer rim stroke
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        // 8. Animated 3D Great-Circle Logistics Arcs (elevated above sphere)
        this._drawArcs(ctx, cx, cy, radius, t);

        // 9. Pulsing 3D Hub Beacons & Floating Labels
        this._drawHubs(ctx, cx, cy, radius, t);

        ctx.restore();
    };

    GlobeInstance.prototype._drawGraticule = function (ctx, cx, cy, radius) {
        ctx.lineWidth = 0.65;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';

        // Parallels (latitude lines)
        for (var lat = -60; lat <= 60; lat += 30) {
            ctx.beginPath();
            var started = false;
            for (var lon = -180; lon <= 180; lon += 8) {
                var rv = rotateVec3(latLonToVec3(lat, lon), this.rotY, this.rotX);
                if (rv.z >= -0.05) {
                    var sx = cx + rv.x * radius;
                    var sy = cy - rv.y * radius;
                    if (!started) {
                        ctx.moveTo(sx, sy);
                        started = true;
                    } else {
                        ctx.lineTo(sx, sy);
                    }
                } else {
                    started = false;
                }
            }
            ctx.stroke();
        }

        // Meridians (longitude lines)
        for (var mlon = -180; mlon < 180; mlon += 30) {
            ctx.beginPath();
            var mStarted = false;
            for (var mlat = -84; mlat <= 84; mlat += 8) {
                var mrv = rotateVec3(latLonToVec3(mlat, mlon), this.rotY, this.rotX);
                if (mrv.z >= -0.05) {
                    var msx = cx + mrv.x * radius;
                    var msy = cy - mrv.y * radius;
                    if (!mStarted) {
                        ctx.moveTo(msx, msy);
                        mStarted = true;
                    } else {
                        ctx.lineTo(msx, msy);
                    }
                } else {
                    mStarted = false;
                }
            }
            ctx.stroke();
        }
    };

    GlobeInstance.prototype._drawContinents = function (ctx, cx, cy, radius) {
        for (var i = 0; i < PRECOMPUTED_LAND.length; i++) {
            var poly = PRECOMPUTED_LAND[i];
            var vecs = poly.vecs;
            var projected = [];
            var visibleCount = 0;

            for (var j = 0; j < vecs.length; j++) {
                var rv = rotateVec3(vecs[j], this.rotY, this.rotX);
                if (rv.z > -0.15) visibleCount++;
                // Clamp vertices slightly behind limb to horizon so polygons wrap smoothly
                var sx, sy;
                if (rv.z >= 0) {
                    sx = cx + rv.x * radius;
                    sy = cy - rv.y * radius;
                } else {
                    var len = Math.hypot(rv.x, rv.y) || 1;
                    sx = cx + (rv.x / len) * radius * 1.01;
                    sy = cy - (rv.y / len) * radius * 1.01;
                }
                projected.push({ x: sx, y: sy, z: rv.z });
            }

            if (visibleCount < 2) continue;

            ctx.beginPath();
            for (var k = 0; k < projected.length; k++) {
                if (k === 0) ctx.moveTo(projected[k].x, projected[k].y);
                else ctx.lineTo(projected[k].x, projected[k].y);
            }
            ctx.closePath();

            if (poly.highlight) {
                ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
                ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
                ctx.lineWidth = 1.05;
            } else {
                ctx.fillStyle = 'rgba(30, 82, 118, 0.36)';
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
                ctx.lineWidth = 0.85;
            }
            ctx.fill();
            ctx.stroke();
        }
    };

    GlobeInstance.prototype._drawArcs = function (ctx, cx, cy, radius, t) {
        for (var i = 0; i < PRECOMPUTED_ROUTES.length; i++) {
            var r = PRECOMPUTED_ROUTES[i];
            var isHighlighted = this.hoverHubId && (r.from === this.hoverHubId || r.to === this.hoverHubId);
            var pts = r.pts;
            var screenPts = [];

            for (var j = 0; j < pts.length; j++) {
                var rv = rotateVec3(pts[j], this.rotY, this.rotX);
                screenPts.push({
                    x: cx + rv.x * radius,
                    y: cy - rv.y * radius,
                    z: rv.z
                });
            }

            // Draw visible segments of the 3D arc
            ctx.beginPath();
            var drawing = false;
            for (var k = 0; k < screenPts.length; k++) {
                var sp = screenPts[k];
                if (sp.z > -0.08) {
                    if (!drawing) {
                        ctx.moveTo(sp.x, sp.y);
                        drawing = true;
                    } else {
                        ctx.lineTo(sp.x, sp.y);
                    }
                } else {
                    drawing = false;
                }
            }
            ctx.strokeStyle = isHighlighted
                ? 'rgba(125, 211, 252, 0.85)'
                : 'rgba(56, 189, 248, 0.28)';
            ctx.lineWidth = isHighlighted ? 2.0 : 1.15;
            ctx.stroke();

            // Traveling glowing logistics pulse along the arc
            var progress = (((t * r.speed + r.phase) % 1) + 1) % 1;
            var idxFloat = progress * (screenPts.length - 1);
            var idx = Math.max(0, Math.min(screenPts.length - 1, Math.floor(idxFloat)));
            var frac = idxFloat - idx;
            var p0 = screenPts[idx];
            var p1 = screenPts[Math.min(idx + 1, screenPts.length - 1)];
            var pz = p0.z + (p1.z - p0.z) * frac;

            if (pz > 0.02) {
                var px = p0.x + (p1.x - p0.x) * frac;
                var py = p0.y + (p1.y - p0.y) * frac;

                // Comet tail
                var tailIdx = Math.max(0, idx - 4);
                ctx.beginPath();
                var tailStarted = false;
                for (var ti = tailIdx; ti <= idx; ti++) {
                    if (screenPts[ti].z > 0) {
                        if (!tailStarted) {
                            ctx.moveTo(screenPts[ti].x, screenPts[ti].y);
                            tailStarted = true;
                        } else {
                            ctx.lineTo(screenPts[ti].x, screenPts[ti].y);
                        }
                    }
                }
                if (tailStarted) {
                    ctx.lineTo(px, py);
                    ctx.strokeStyle = r.color;
                    ctx.lineWidth = isHighlighted ? 2.6 : 1.9;
                    ctx.stroke();
                }

                // Bright head particle
                var pGrad = ctx.createRadialGradient(px, py, 0.5, px, py, isHighlighted ? 7 : 5);
                pGrad.addColorStop(0, '#ffffff');
                pGrad.addColorStop(0.4, r.color);
                pGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = pGrad;
                ctx.beginPath();
                ctx.arc(px, py, isHighlighted ? 7 : 5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    };

    GlobeInstance.prototype._drawHubs = function (ctx, cx, cy, radius, t) {
        var visibleHubs = [];

        for (var i = 0; i < HUBS.length; i++) {
            var h = HUBS[i];
            var rv = rotateVec3(h.vec, this.rotY, this.rotX);
            if (rv.z <= 0.02) continue;

            visibleHubs.push({
                hub: h,
                sx: cx + rv.x * radius,
                sy: cy - rv.y * radius,
                z: rv.z
            });
        }

        // Sort back-to-front for beacons; track label boxes for collision avoidance
        visibleHubs.sort(function (a, b) { return a.z - b.z; });

        var fontSize = this.isModal ? 12 : (this.width < 480 ? 9.5 : 10.5);
        ctx.font = '700 ' + fontSize + 'px Pretendard, system-ui, -apple-system, sans-serif';
        ctx.textBaseline = 'middle';

        // 1st pass: Draw all pulsing beacons
        for (var j = 0; j < visibleHubs.length; j++) {
            var item = visibleHubs[j];
            var hub = item.hub;
            var alpha = Math.min(1, (item.z - 0.02) * 3.2);
            var isHovered = this.hoverHubId === hub.id;
            var pulse = ((t * (hub.primary ? 1.15 : 0.8) + j * 0.27) % 1);

            ctx.save();
            ctx.globalAlpha = alpha;

            // Expanding radar ring
            var ringR = (hub.primary ? 5 : 3.5) + pulse * (hub.primary ? 15 : 10);
            ctx.strokeStyle = hub.color;
            ctx.globalAlpha = alpha * (1 - pulse) * 0.75;
            ctx.lineWidth = hub.primary ? 1.5 : 1.1;
            ctx.beginPath();
            ctx.arc(item.sx, item.sy, ringR, 0, Math.PI * 2);
            ctx.stroke();

            // Outer beacon glow
            ctx.globalAlpha = alpha;
            var glowR = (hub.primary ? 11 : 8) * (isHovered ? 1.35 : 1);
            var g = ctx.createRadialGradient(item.sx, item.sy, 1, item.sx, item.sy, glowR);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.35, hub.glow);
            g.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(item.sx, item.sy, glowR, 0, Math.PI * 2);
            ctx.fill();

            // Core dot
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(item.sx, item.sy, hub.primary ? 3.2 : 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 2nd pass: Draw labels with priority & collision avoidance
        var labelOrder = visibleHubs.slice().sort(function (a, b) {
            var aHov = (a.hub.id === this.hoverHubId) ? 2 : (a.hub.primary ? 1 : 0);
            var bHov = (b.hub.id === this.hoverHubId) ? 2 : (b.hub.primary ? 1 : 0);
            if (bHov !== aHov) return bHov - aHov;
            return b.z - a.z;
        }.bind(this));

        var placedBoxes = [];
        function overlapsAny(x, y, bw, bh) {
            var pad = 3;
            for (var p = 0; p < placedBoxes.length; p++) {
                var b = placedBoxes[p];
                if (x - pad < b.x + b.w && x + bw + pad > b.x &&
                    y - pad < b.y + b.h && y + bh + pad > b.y) {
                    return true;
                }
            }
            return false;
        }

        for (var m = 0; m < labelOrder.length; m++) {
            var lItem = labelOrder[m];
            var lHub = lItem.hub;
            var lHovered = this.hoverHubId === lHub.id;
            var lAlpha = Math.min(1, (lItem.z - 0.05) * 3.0);
            if (lAlpha <= 0.08 && !lHovered) continue;

            var labelText = lHub.label;
            var padX = 6;
            var textW = ctx.measureText(labelText).width;
            var boxW = textW + padX * 2;
            var boxH = fontSize + 7;

            var baseRightX = lItem.sx + 8;
            var baseLeftX = lItem.sx - boxW - 8;
            var preferLeft = lItem.sx > cx + radius * 0.35;
            var candidates = preferLeft
                ? [
                    { x: baseLeftX, y: lItem.sy - boxH * 0.5 },
                    { x: baseRightX, y: lItem.sy - boxH * 0.5 },
                    { x: baseLeftX, y: lItem.sy - boxH * 1.45 },
                    { x: baseLeftX, y: lItem.sy + boxH * 0.45 }
                ]
                : [
                    { x: baseRightX, y: lItem.sy - boxH * 0.5 },
                    { x: baseLeftX, y: lItem.sy - boxH * 0.5 },
                    { x: baseRightX, y: lItem.sy - boxH * 1.45 },
                    { x: baseRightX, y: lItem.sy + boxH * 0.45 }
                ];

            var chosen = null;
            for (var c = 0; c < candidates.length; c++) {
                var cand = candidates[c];
                if (cand.x < 6 || cand.x + boxW > this.width - 6) continue;
                if (cand.y < 42 || cand.y + boxH > this.height - 40) continue;
                if (!overlapsAny(cand.x, cand.y, boxW, boxH)) {
                    chosen = cand;
                    break;
                }
            }

            if (!chosen) {
                if (lHovered || lHub.primary) {
                    chosen = {
                        x: Math.max(6, Math.min(this.width - boxW - 6, preferLeft ? baseLeftX : baseRightX)),
                        y: Math.max(42, Math.min(this.height - boxH - 40, lItem.sy - boxH * 0.5))
                    };
                } else {
                    continue;
                }
            }

            placedBoxes.push({ x: chosen.x, y: chosen.y, w: boxW, h: boxH });

            ctx.save();
            ctx.globalAlpha = lHovered ? 1 : lAlpha;
            ctx.fillStyle = lHovered
                ? 'rgba(14, 165, 233, 0.94)'
                : (lHub.primary ? 'rgba(6, 28, 56, 0.88)' : 'rgba(4, 18, 38, 0.78)');
            ctx.strokeStyle = lHovered
                ? 'rgba(224, 242, 254, 0.95)'
                : (lHub.primary ? 'rgba(56, 189, 248, 0.8)' : 'rgba(52, 211, 153, 0.45)');
            ctx.lineWidth = lHovered ? 1.3 : 0.9;

            this._roundRect(ctx, chosen.x, chosen.y, boxW, boxH, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = lHovered ? '#ffffff' : (lHub.primary ? '#e0f2fe' : '#d1fae5');
            ctx.fillText(labelText, chosen.x + padX, chosen.y + boxH * 0.5 + 0.5);
            ctx.restore();
        }
    };

    GlobeInstance.prototype._roundRect = function (ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    };

    // =========================================================================
    // 5. FULLSCREEN 3D GLOBE MODAL & PUBLIC API
    // =========================================================================
    var instances = {};
    var modalGlobe = null;

    function ensureModalElement() {
        var existing = document.getElementById('ata-globe-modal');
        if (existing) return existing;

        var modal = document.createElement('div');
        modal.id = 'ata-globe-modal';
        modal.className = 'fixed inset-0 hidden items-center justify-center p-4 sm:p-6';
        modal.style.cssText = 'z-index:9999; background:rgba(2,6,23,0.9); backdrop-filter:blur(8px);';
        modal.innerHTML = [
            '<div class="relative w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col" style="height:82vh; max-height:760px; background:#020814; border:1px solid rgba(56,189,248,0.35);">',
            '  <div class="flex items-center justify-between px-5 sm:px-7 py-4 z-20" style="border-bottom:1px solid rgba(255,255,255,0.1); background:rgba(2,6,23,0.85);">',
            '    <div>',
            '      <div class="text-xs font-extrabold tracking-widest uppercase" style="color:#38bdf8;">GLOBAL NETWORK SERVICES</div>',
            '      <h3 class="text-base sm:text-lg font-extrabold text-white">ATA-TECH 3D 글로벌 스마트 물류 인프라 네트워크</h3>',
            '    </div>',
            '    <div class="flex items-center gap-2">',
            '      <button type="button" id="ata-globe-modal-pause" class="px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer" style="background:rgba(255,255,255,0.1); color:#bae6fd; border:1px solid rgba(255,255,255,0.18);">',
            '        <i class="fa-solid fa-pause mr-1"></i> 일시정지',
            '      </button>',
            '      <button type="button" id="ata-globe-modal-close" class="w-9 h-9 rounded-full text-white flex items-center justify-center transition-colors cursor-pointer" style="background:rgba(255,255,255,0.12);" aria-label="닫기">',
            '        <i class="fa-solid fa-xmark text-base"></i>',
            '      </button>',
            '    </div>',
            '  </div>',
            '  <div class="relative flex-1 w-full overflow-hidden">',
            '    <canvas id="ata-globe-modal-canvas" class="w-full h-full block"></canvas>',
            '    <div class="pointer-events-none absolute top-4 left-5 text-xs font-semibold px-3 py-1.5 rounded-full" style="color:#bae6fd; background:rgba(2,8,20,0.68); border:1px solid rgba(56,189,248,0.25);">',
            '      <i class="fa-solid fa-hand-pointer mr-1" style="color:#38bdf8;"></i> 마우스 드래그로 3D 지구본을 자유롭게 회전해 보세요',
            '    </div>',
            '  </div>',
            '  <div id="ata-globe-modal-hubs" class="flex flex-wrap items-center gap-2 px-5 py-3 z-20" style="border-top:1px solid rgba(255,255,255,0.1); background:rgba(2,6,23,0.92);"></div>',
            '</div>'
        ].join('');

        document.body.appendChild(modal);

        var hubsBar = modal.querySelector('#ata-globe-modal-hubs');
        HUBS.forEach(function (h) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer';
            btn.style.cssText = h.primary
                ? 'background:rgba(14,165,233,0.22); color:#bae6fd; border:1px solid rgba(56,189,248,0.45);'
                : 'background:rgba(16,185,129,0.14); color:#a7f3d0; border:1px solid rgba(52,211,153,0.32);';
            btn.textContent = h.label;
            btn.addEventListener('click', function () {
                if (modalGlobe) modalGlobe.focusHub(h.id);
            });
            hubsBar.appendChild(btn);
        });

        var closeBtn = modal.querySelector('#ata-globe-modal-close');
        var pauseBtn = modal.querySelector('#ata-globe-modal-pause');

        function closeModal() {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            if (modalGlobe) modalGlobe.visible = false;
        }

        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                closeModal();
            }
        });

        pauseBtn.addEventListener('click', function () {
            if (!modalGlobe) return;
            var isPaused = modalGlobe.togglePause();
            pauseBtn.innerHTML = isPaused
                ? '<i class="fa-solid fa-play mr-1"></i> 자동회전'
                : '<i class="fa-solid fa-pause mr-1"></i> 일시정지';
        });

        return modal;
    }

    window.openGlobalGlobeModal = function () {
        var modal = ensureModalElement();
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        var canvas = document.getElementById('ata-globe-modal-canvas');
        if (!modalGlobe) {
            modalGlobe = new GlobeInstance(canvas, { isModal: true, autoRotateSpeed: 0.0024 });
        } else {
            modalGlobe.visible = true;
            modalGlobe.resize();
        }
        setTimeout(function () {
            if (modalGlobe) modalGlobe.resize();
        }, 60);
    };

    window.initGlobalNetworkGlobes = function () {
        var canvases = document.querySelectorAll('canvas[data-ata-globe]');
        for (var i = 0; i < canvases.length; i++) {
            var c = canvases[i];
            var id = c.id || ('ata-globe-' + i);
            if (!instances[id]) {
                instances[id] = new GlobeInstance(c, {
                    isModal: false,
                    autoRotateSpeed: 0.0028
                });
            } else {
                instances[id].resize();
            }
        }
    };

    window.resizeGlobalNetworkGlobes = function () {
        Object.keys(instances).forEach(function (k) {
            instances[k].resize();
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', window.initGlobalNetworkGlobes);
    } else {
        window.initGlobalNetworkGlobes();
    }
})();
