/**
 * ATA-TECH Photorealistic WebGL 3D Global Network Earth (Three.js)
 * Real NASA Blue Marble satellite texture + 3D terrain bump relief +
 * specular ocean shimmer + GLSL Fresnel atmospheric glow + 3D starfield +
 * animated great-circle logistics arcs + crisp non-overlapping 2D hub labels.
 */
(function () {
    'use strict';

    var DEG2RAD = Math.PI / 180;

    // =========================================================================
    // 1. GLOBAL NETWORK HUBS & ROUTES (10 ATA-TECH Worldwide Hubs)
    // =========================================================================
    var HUBS = [
        { id: 'korea',     label: 'Korea(한국)',                lat: 37.5,  lon: 127.0, primary: true,  color: '#38bdf8', hex: 0x38bdf8 },
        { id: 'china',     label: '중국지사(제조사)',            lat: 31.2,  lon: 118.8, primary: true,  color: '#34d399', hex: 0x34d399 },
        { id: 'sea',       label: 'Southeast Asia(동남아시아)',  lat: 13.7,  lon: 101.5, primary: false, color: '#2dd4bf', hex: 0x2dd4bf },
        { id: 'australia', label: 'Australia(호주)',            lat: -25.3, lon: 133.8, primary: false, color: '#2dd4bf', hex: 0x2dd4bf },
        { id: 'america',   label: 'America(미국)',              lat: 38.9,  lon: -98.5, primary: false, color: '#34d399', hex: 0x34d399 },
        { id: 'russia',    label: 'Russia(러시아)',             lat: 60.0,  lon: 82.0,  primary: false, color: '#5eead4', hex: 0x5eead4 },
        { id: 'germany',   label: 'Germany(독일)',              lat: 51.2,  lon: 10.4,  primary: false, color: '#34d399', hex: 0x34d399 },
        { id: 'egypt',     label: 'Egypt(이집트)',              lat: 26.8,  lon: 30.8,  primary: false, color: '#2dd4bf', hex: 0x2dd4bf },
        { id: 'yemen',     label: 'Yemen(예멘)',                lat: 15.6,  lon: 48.5,  primary: false, color: '#2dd4bf', hex: 0x2dd4bf },
        { id: 'africa',    label: 'Africa(아프리카)',           lat: 2.0,   lon: 21.0,  primary: false, color: '#10b981', hex: 0x10b981 }
    ];

    var ROUTES = [
        { from: 'korea',   to: 'china',     speed: 0.42, phase: 0.00, hex: 0x38bdf8 },
        { from: 'korea',   to: 'america',   speed: 0.24, phase: 0.15, hex: 0x38bdf8 },
        { from: 'korea',   to: 'germany',   speed: 0.22, phase: 0.35, hex: 0x38bdf8 },
        { from: 'korea',   to: 'russia',    speed: 0.28, phase: 0.52, hex: 0x7dd3fc },
        { from: 'korea',   to: 'australia', speed: 0.26, phase: 0.71, hex: 0x38bdf8 },
        { from: 'korea',   to: 'sea',       speed: 0.35, phase: 0.25, hex: 0x2dd4bf },
        { from: 'china',   to: 'america',   speed: 0.21, phase: 0.62, hex: 0x34d399 },
        { from: 'china',   to: 'germany',   speed: 0.23, phase: 0.84, hex: 0x34d399 },
        { from: 'china',   to: 'egypt',     speed: 0.27, phase: 0.11, hex: 0x2dd4bf },
        { from: 'china',   to: 'yemen',     speed: 0.29, phase: 0.45, hex: 0x2dd4bf },
        { from: 'china',   to: 'africa',    speed: 0.22, phase: 0.77, hex: 0x10b981 },
        { from: 'china',   to: 'australia', speed: 0.25, phase: 0.33, hex: 0x34d399 },
        { from: 'china',   to: 'sea',       speed: 0.38, phase: 0.58, hex: 0x34d399 },
        { from: 'germany', to: 'america',   speed: 0.24, phase: 0.90, hex: 0x38bdf8 }
    ];

    var HUB_MAP = {};
    HUBS.forEach(function (h) { HUB_MAP[h.id] = h; });

    // Shared Three.js texture cache (loaded once, reused by all globe instances)
    var sharedTextures = null;
    function getEarthTextures() {
        if (sharedTextures || typeof THREE === 'undefined') return sharedTextures;
        var loader = new THREE.TextureLoader();
        sharedTextures = {
            color: loader.load('assets/textures/earth-blue-marble.jpg'),
            bump: loader.load('assets/textures/earth-topology.png'),
            specular: loader.load('assets/textures/earth-water.png')
        };
        if (sharedTextures.color) {
            sharedTextures.color.anisotropy = 8;
        }
        return sharedTextures;
    }

    // Standard Three.js SphereGeometry UV mapping:
    // lon=0 faces +X; to align equirectangular map cleanly with lat/lon:
    function latLonToVector3(lat, lon, radius) {
        var phi = (90 - lat) * DEG2RAD;
        var theta = (lon + 180) * DEG2RAD;
        return new THREE.Vector3(
            -radius * Math.sin(phi) * Math.cos(theta),
             radius * Math.cos(phi),
             radius * Math.sin(phi) * Math.sin(theta)
        );
    }

    // =========================================================================
    // 2. REALISTIC THREE.JS GLOBE INSTANCE
    // =========================================================================
    function RealisticGlobe(canvas, options) {
        this.canvas = canvas;
        this.options = options || {};
        this.isModal = !!this.options.isModal;

        // Wrap / attach a transparent 2D label overlay canvas on top of WebGL canvas
        var parent = canvas.parentElement;
        if (parent) {
            if (getComputedStyle(parent).position === 'static') {
                parent.style.position = 'relative';
            }
            this.labelCanvas = document.createElement('canvas');
            this.labelCanvas.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:5; display:block;';
            parent.appendChild(this.labelCanvas);
            this.labelCtx = this.labelCanvas.getContext('2d');
        }

        // Initial orientation centered on Korea & China (lon ~ 122E, lat ~ 26N)
        this.rotY = (-122 - 90) * DEG2RAD;
        this.rotX = 24 * DEG2RAD;
        this.velY = 0;
        this.velX = 0;
        this.autoRotateSpeed = this.options.autoRotateSpeed || 0.0022;
        this.paused = false;

        this.targetRotY = null;
        this.targetRotX = null;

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

        this._initThree();
        this._bindEvents();
        this.resize();
        this.start();
    }

    RealisticGlobe.prototype._initThree = function () {
        var THREE = window.THREE;
        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(40, 1.33, 0.1, 100);
        this.camera.position.set(0, this.isModal ? 0 : 0.08, this.isModal ? 2.95 : 3.25);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(this.dpr);
        this.renderer.setClearColor(0x020814, 1);

        // 1. Realistic Space & Studio Sunlight
        var ambient = new THREE.AmbientLight(0x88b4e6, 0.72);
        this.scene.add(ambient);

        var sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
        sunLight.position.set(4.5, 2.8, 5.2);
        this.scene.add(sunLight);

        var rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
        rimLight.position.set(-5.0, -1.5, -3.5);
        this.scene.add(rimLight);

        // 2. 3D Starfield Background
        var starCount = 550;
        var starPos = new Float32Array(starCount * 3);
        var seed = 4242;
        function rand() {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        }
        for (var s = 0; s < starCount; s++) {
            var r = 12 + rand() * 24;
            var theta = rand() * Math.PI * 2;
            var phi = Math.acos(2 * rand() - 1);
            starPos[s * 3]     = r * Math.sin(phi) * Math.cos(theta);
            starPos[s * 3 + 1] = r * Math.cos(phi);
            starPos[s * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        var starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        var starMat = new THREE.PointsMaterial({
            color: 0xcbe8ff,
            size: 0.065,
            transparent: true,
            opacity: 0.75
        });
        this.stars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.stars);

        // 3. Rotating Globe Group
        this.globeGroup = new THREE.Group();
        this.scene.add(this.globeGroup);

        var textures = getEarthTextures();

        // Photorealistic Earth Sphere
        var earthGeo = new THREE.SphereGeometry(1.0, 72, 72);
        var earthMat = new THREE.MeshPhongMaterial({
            map: textures ? textures.color : null,
            bumpMap: textures ? textures.bump : null,
            bumpScale: 0.032,
            specularMap: textures ? textures.specular : null,
            specular: new THREE.Color(0x2d6a9f),
            shininess: 22
        });
        this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
        this.globeGroup.add(this.earthMesh);

        // 4. Atmospheric Fresnel Glow Halo (GLSL Shader)
        var atmoGeo = new THREE.SphereGeometry(1.075, 64, 64);
        var atmoMat = new THREE.ShaderMaterial({
            vertexShader: [
                'varying vec3 vNormal;',
                'void main() {',
                '  vNormal = normalize(normalMatrix * normal);',
                '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
                '}'
            ].join('\n'),
            fragmentShader: [
                'varying vec3 vNormal;',
                'void main() {',
                '  float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);',
                '  gl_FragColor = vec4(0.22, 0.74, 0.98, 1.0) * intensity * 1.15;',
                '}'
            ].join('\n'),
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true,
            depthWrite: false
        });
        this.atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
        this.scene.add(this.atmoMesh);

        // Subtle front-side thin atmosphere rim
        var rimGeo = new THREE.SphereGeometry(1.012, 64, 64);
        var rimMat = new THREE.ShaderMaterial({
            vertexShader: [
                'varying vec3 vNormal;',
                'void main() {',
                '  vNormal = normalize(normalMatrix * normal);',
                '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
                '}'
            ].join('\n'),
            fragmentShader: [
                'varying vec3 vNormal;',
                'void main() {',
                '  float rim = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.5);',
                '  gl_FragColor = vec4(0.35, 0.80, 1.0, rim * 0.48);',
                '}'
            ].join('\n'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        });
        this.globeGroup.add(new THREE.Mesh(rimGeo, rimMat));

        // 5. 3D Hub Beacons & Radar Rings
        this.hubMeshes = [];
        var pinGeo = new THREE.SphereGeometry(0.017, 16, 16);
        var primaryPinGeo = new THREE.SphereGeometry(0.023, 16, 16);
        var ringGeo = new THREE.RingGeometry(0.022, 0.032, 32);

        HUBS.forEach(function (hub, idx) {
            var pos = latLonToVector3(hub.lat, hub.lon, 1.008);
            var pinMat = new THREE.MeshBasicMaterial({ color: hub.primary ? 0xffffff : hub.hex });
            var pin = new THREE.Mesh(hub.primary ? primaryPinGeo : pinGeo, pinMat);
            pin.position.copy(pos);
            this.globeGroup.add(pin);

            var glowMat = new THREE.MeshBasicMaterial({
                color: hub.hex,
                transparent: true,
                opacity: 0.85,
                side: THREE.DoubleSide
            });
            var ring = new THREE.Mesh(ringGeo, glowMat);
            ring.position.copy(latLonToVector3(hub.lat, hub.lon, 1.012));
            ring.lookAt(pos.clone().multiplyScalar(2));
            this.globeGroup.add(ring);

            this.hubMeshes.push({
                hub: hub,
                pos: pos,
                ring: ring,
                phase: idx * 0.27
            });
        }, this);

        // 6. 3D Elevated Great-Circle Logistics Arcs + Traveling Comets
        this.arcData = [];
        var cometGeo = new THREE.SphereGeometry(0.015, 12, 12);

        ROUTES.forEach(function (r) {
            var fromHub = HUB_MAP[r.from];
            var toHub = HUB_MAP[r.to];
            var vStart = latLonToVector3(fromHub.lat, fromHub.lon, 1.008);
            var vEnd = latLonToVector3(toHub.lat, toHub.lon, 1.008);

            var angle = vStart.angleTo(vEnd);
            var midLift = 1.06 + (angle / Math.PI) * 0.34;
            var pts = [];
            var steps = 40;
            for (var i = 0; i <= steps; i++) {
                var frac = i / steps;
                var p = new THREE.Vector3().copy(vStart).lerp(vEnd, frac).normalize();
                var lift = 1.008 + Math.sin(frac * Math.PI) * (midLift - 1.008);
                p.multiplyScalar(lift);
                pts.push(p);
            }

            var curve = new THREE.CatmullRomCurve3(pts);
            var curveGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
            var curveMat = new THREE.LineBasicMaterial({
                color: r.hex,
                transparent: true,
                opacity: 0.42
            });
            var line = new THREE.Line(curveGeo, curveMat);
            this.globeGroup.add(line);

            var cometMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            var comet = new THREE.Mesh(cometGeo, cometMat);
            this.globeGroup.add(comet);

            this.arcData.push({
                route: r,
                curve: curve,
                line: line,
                comet: comet
            });
        }, this);
    };

    RealisticGlobe.prototype.resize = function () {
        var rect = this.canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;

        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height, false);

        if (this.labelCanvas) {
            this.labelCanvas.width = Math.round(this.width * this.dpr);
            this.labelCanvas.height = Math.round(this.height * this.dpr);
        }
    };

    RealisticGlobe.prototype.focusHub = function (hubId) {
        var hub = HUB_MAP[hubId];
        if (!hub) return;
        this.targetRotY = (-hub.lon - 90) * DEG2RAD;
        this.targetRotX = Math.max(-0.95, Math.min(0.95, hub.lat * DEG2RAD));
        this.velY = 0;
        this.velX = 0;
    };

    RealisticGlobe.prototype.togglePause = function () {
        this.paused = !this.paused;
        return this.paused;
    };

    RealisticGlobe.prototype._bindEvents = function () {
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
            if (!self.dragging) return;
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
            if (e.button === 0) onDown(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', function (e) {
            if (self.dragging) onMove(e.clientX, e.clientY);
        });
        window.addEventListener('mouseup', onUp);

        el.addEventListener('touchstart', function (e) {
            if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        el.addEventListener('touchmove', function (e) {
            if (e.touches.length === 1 && self.dragging) onMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        window.addEventListener('touchend', onUp);

        if (typeof ResizeObserver !== 'undefined') {
            this._ro = new ResizeObserver(function () { self.resize(); });
            this._ro.observe(el);
        } else {
            window.addEventListener('resize', function () { self.resize(); });
        }

        if (typeof IntersectionObserver !== 'undefined') {
            this._io = new IntersectionObserver(function (entries) {
                if (entries[0]) self.visible = entries[0].isIntersecting;
            }, { threshold: 0.02 });
            this._io.observe(el);
        }
    };

    RealisticGlobe.prototype.start = function () {
        if (this.rafId) return;
        var self = this;
        function loop(now) {
            self.rafId = requestAnimationFrame(loop);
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

    RealisticGlobe.prototype.update = function () {
        if (this.dragging) return;

        if (this.targetRotY !== null && this.targetRotX !== null) {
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

        if (Math.abs(this.velY) > 0.0002 || Math.abs(this.velX) > 0.0002) {
            this.rotY += this.velY;
            this.rotX = Math.max(-1.05, Math.min(1.05, this.rotX + this.velX));
            this.velY *= 0.93;
            this.velX *= 0.93;
        } else if (!this.paused) {
            this.rotY -= this.autoRotateSpeed;
        }
    };

    RealisticGlobe.prototype.render = function (now) {
        var t = Math.max(0, (now - this.startTime) * 0.001);

        // Apply rotation to globe group
        this.globeGroup.rotation.y = this.rotY;
        this.globeGroup.rotation.x = this.rotX;
        if (this.stars) {
            this.stars.rotation.y = t * 0.006;
        }

        // Animate radar rings
        for (var i = 0; i < this.hubMeshes.length; i++) {
            var hm = this.hubMeshes[i];
            var pulse = (t * (hm.hub.primary ? 1.15 : 0.8) + hm.phase) % 1;
            var scale = 0.9 + pulse * (hm.hub.primary ? 2.4 : 1.7);
            hm.ring.scale.set(scale, scale, 1);
            hm.ring.material.opacity = (1 - pulse) * 0.85;
        }

        // Animate traveling logistics comets along 3D curves
        for (var j = 0; j < this.arcData.length; j++) {
            var ad = this.arcData[j];
            var prog = (((t * ad.route.speed + ad.route.phase) % 1) + 1) % 1;
            var pt = ad.curve.getPointAt(prog);
            ad.comet.position.copy(pt);
        }

        this.renderer.render(this.scene, this.camera);
        this._drawLabelsOverlay();
    };

    RealisticGlobe.prototype._drawLabelsOverlay = function () {
        if (!this.labelCtx || !this.width || !this.height) return;
        var ctx = this.labelCtx;
        var w = this.width;
        var h = this.height;

        ctx.save();
        ctx.scale(this.dpr, this.dpr);
        ctx.clearRect(0, 0, w, h);

        this.globeGroup.updateMatrixWorld(true);
        var camPos = this.camera.position;

        var visibleHubs = [];
        for (var i = 0; i < this.hubMeshes.length; i++) {
            var hm = this.hubMeshes[i];
            var worldPos = hm.pos.clone().applyMatrix4(this.globeGroup.matrixWorld);
            var normal = worldPos.clone().normalize();
            var toCam = camPos.clone().sub(worldPos).normalize();
            var facing = normal.dot(toCam);
            if (facing <= 0.12) continue;

            var ndc = worldPos.clone().project(this.camera);
            var sx = (ndc.x * 0.5 + 0.5) * w;
            var sy = (-ndc.y * 0.5 + 0.5) * h;

            visibleHubs.push({
                hub: hm.hub,
                sx: sx,
                sy: sy,
                facing: facing
            });
        }

        // Priority: primary hubs first, then closest to center (highest facing)
        visibleHubs.sort(function (a, b) {
            var ap = a.hub.primary ? 1 : 0;
            var bp = b.hub.primary ? 1 : 0;
            if (bp !== ap) return bp - ap;
            return b.facing - a.facing;
        });

        var fontSize = this.isModal ? 12 : (w < 480 ? 9.5 : 11);
        ctx.font = '700 ' + fontSize + 'px Pretendard, system-ui, -apple-system, sans-serif';
        ctx.textBaseline = 'middle';

        var placed = [];
        function overlaps(x, y, bw, bh) {
            var pad = 4;
            for (var p = 0; p < placed.length; p++) {
                var b = placed[p];
                if (x - pad < b.x + b.w && x + bw + pad > b.x &&
                    y - pad < b.y + b.h && y + bh + pad > b.y) {
                    return true;
                }
            }
            return false;
        }

        for (var k = 0; k < visibleHubs.length; k++) {
            var item = visibleHubs[k];
            var hub = item.hub;
            var alpha = Math.min(1, (item.facing - 0.12) * 2.8);
            if (alpha <= 0.08) continue;

            var text = hub.label;
            var padX = 7;
            var boxW = ctx.measureText(text).width + padX * 2;
            var boxH = fontSize + 8;

            var preferLeft = item.sx > w * 0.58;
            var rightX = item.sx + 9;
            var leftX = item.sx - boxW - 9;
            var candidates = preferLeft
                ? [
                    { x: leftX,  y: item.sy - boxH * 0.5 },
                    { x: rightX, y: item.sy - boxH * 0.5 },
                    { x: leftX,  y: item.sy - boxH * 1.45 },
                    { x: leftX,  y: item.sy + boxH * 0.45 }
                ]
                : [
                    { x: rightX, y: item.sy - boxH * 0.5 },
                    { x: leftX,  y: item.sy - boxH * 0.5 },
                    { x: rightX, y: item.sy - boxH * 1.45 },
                    { x: rightX, y: item.sy + boxH * 0.45 }
                ];

            var chosen = null;
            for (var c = 0; c < candidates.length; c++) {
                var cand = candidates[c];
                if (cand.x < 8 || cand.x + boxW > w - 8) continue;
                if (cand.y < 52 || cand.y + boxH > h - 46) continue;
                if (!overlaps(cand.x, cand.y, boxW, boxH)) {
                    chosen = cand;
                    break;
                }
            }
            if (!chosen) {
                if (hub.primary) {
                    chosen = {
                        x: Math.max(8, Math.min(w - boxW - 8, preferLeft ? leftX : rightX)),
                        y: Math.max(52, Math.min(h - boxH - 46, item.sy - boxH * 0.5))
                    };
                } else {
                    continue;
                }
            }

            placed.push({ x: chosen.x, y: chosen.y, w: boxW, h: boxH });

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = hub.primary ? 'rgba(6, 26, 54, 0.88)' : 'rgba(4, 16, 34, 0.80)';
            ctx.strokeStyle = hub.primary ? 'rgba(56, 189, 248, 0.88)' : 'rgba(148, 226, 213, 0.55)';
            ctx.lineWidth = hub.primary ? 1.25 : 0.9;

            this._roundRect(ctx, chosen.x, chosen.y, boxW, boxH, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = hub.primary ? '#f0f9ff' : '#ecfdf5';
            ctx.fillText(text, chosen.x + padX, chosen.y + boxH * 0.5 + 0.5);
            ctx.restore();
        }

        ctx.restore();
    };

    RealisticGlobe.prototype._roundRect = function (ctx, x, y, w, h, r) {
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
    // 3. FULLSCREEN 3D EARTH MODAL & PUBLIC API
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
            '  <div class="flex items-center justify-between px-5 sm:px-7 py-4 z-20" style="border-bottom:1px solid rgba(255,255,255,0.1); background:rgba(2,6,23,0.88);">',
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
            '    <div class="pointer-events-none absolute top-4 left-5 text-xs font-semibold px-3 py-1.5 rounded-full z-10" style="color:#bae6fd; background:rgba(2,8,20,0.68); border:1px solid rgba(56,189,248,0.25);">',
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
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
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
        if (typeof THREE === 'undefined') return;
        var modal = ensureModalElement();
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        var canvas = document.getElementById('ata-globe-modal-canvas');
        if (!modalGlobe) {
            modalGlobe = new RealisticGlobe(canvas, { isModal: true, autoRotateSpeed: 0.0020 });
        } else {
            modalGlobe.visible = true;
            modalGlobe.resize();
        }
        setTimeout(function () {
            if (modalGlobe) modalGlobe.resize();
        }, 60);
    };

    window.initGlobalNetworkGlobes = function () {
        if (typeof THREE === 'undefined') {
            setTimeout(window.initGlobalNetworkGlobes, 120);
            return;
        }
        var canvases = document.querySelectorAll('canvas[data-ata-globe]');
        for (var i = 0; i < canvases.length; i++) {
            var c = canvases[i];
            var id = c.id || ('ata-globe-' + i);
            if (!instances[id]) {
                instances[id] = new RealisticGlobe(c, {
                    isModal: false,
                    autoRotateSpeed: 0.0022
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
