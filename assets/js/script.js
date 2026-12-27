document.addEventListener('DOMContentLoaded', function() {
    const hasBootstrap = typeof bootstrap !== 'undefined';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let spawnCanvasBurst = null;
    document.documentElement.classList.toggle('no-bootstrap', !hasBootstrap);

    // Reading progress indicator
    const progressBar = document.getElementById('readingProgressBar');
    if (progressBar) {
        let progressFrame = 0;
        const updateReadingProgress = () => {
            if (progressFrame) return;
            progressFrame = window.requestAnimationFrame(() => {
                const scrollable = document.documentElement.scrollHeight - window.innerHeight;
                const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
                progressBar.style.transform = `scaleX(${progress})`;
                progressFrame = 0;
            });
        };
        updateReadingProgress();
        window.addEventListener('scroll', updateReadingProgress, { passive: true });
        window.addEventListener('resize', updateReadingProgress, { passive: true });
    }

    // Dynamic copyright year
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // Interactive, click-to-run trajectory sketch; isolated so Canvas unavailability never blocks other initializers.
    function initTrajectoryLab() {
        const trajectoryCanvas = document.getElementById('trajectoryCanvas');
        const launchAngle = document.getElementById('launchAngle');
        const launchAngleOutput = document.getElementById('launchAngleOutput');
        const launchButton = document.getElementById('launchButton');
        const trajectoryStatus = document.getElementById('trajectoryStatus');

        if (!trajectoryCanvas || !launchAngle || !launchAngleOutput || !launchButton || !trajectoryStatus) return;
        const context = trajectoryCanvas.getContext('2d');
        const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
        let animationFrame = 0;
        let isAnimating = false;
        if (!context) return;

        const drawScene = (angle, projectile = null) => {
            const bounds = trajectoryCanvas.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return null;

            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const pixelWidth = Math.round(bounds.width * pixelRatio);
            const pixelHeight = Math.round(bounds.height * pixelRatio);
            if (trajectoryCanvas.width !== pixelWidth || trajectoryCanvas.height !== pixelHeight) {
                trajectoryCanvas.width = pixelWidth;
                trajectoryCanvas.height = pixelHeight;
            }
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

            const width = bounds.width;
            const height = bounds.height;
            const scale = height / 300;
            const start = { x: width * 0.1, y: height * 0.84 };
            const target = { x: width * 0.72, y: 0 };
            const speed = 640 * scale;
            const gravity = 1000 * scale;
            const radians = angle * Math.PI / 180;
            const horizontalDistance = target.x - start.x;
            const flightTime = horizontalDistance / (speed * Math.cos(radians));
            const pointAt = time => ({
                x: start.x + speed * Math.cos(radians) * time,
                y: start.y - speed * Math.sin(radians) * time + 0.5 * gravity * time * time
            });
            const referenceTime = horizontalDistance / (speed * Math.cos(Math.PI / 4));
            target.y = start.y - speed * Math.sin(Math.PI / 4) * referenceTime
                + 0.5 * gravity * referenceTime * referenceTime;
            const targetRadius = height * 0.045;
            const groundY = height * 0.96;

            context.clearRect(0, 0, width, height);
            const sky = context.createLinearGradient(0, 0, width, height);
            sky.addColorStop(0, '#11152e');
            sky.addColorStop(0.55, '#0b1328');
            sky.addColorStop(1, '#17142f');
            context.fillStyle = sky;
            context.fillRect(0, 0, width, height);
            const stars = [
                [0.08, 0.2], [0.18, 0.71], [0.3, 0.36], [0.4, 0.13],
                [0.53, 0.78], [0.64, 0.27], [0.85, 0.68], [0.93, 0.2]
            ];
            stars.forEach(([x, y], index) => {
                context.beginPath();
                context.fillStyle = index % 3 === 0 ? 'rgba(255, 213, 138, 0.8)' : 'rgba(192, 216, 255, 0.78)';
                context.shadowColor = index % 3 === 0 ? '#ffd58a' : '#79baff';
                context.shadowBlur = 7;
                context.arc(width * x, height * y, index % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
                context.fill();
            });
            context.shadowBlur = 0;
            context.strokeStyle = 'rgba(154, 168, 230, 0.1)';
            context.lineWidth = 1;
            for (let x = 20; x < width; x += 32) {
                context.beginPath();
                context.moveTo(x, 0);
                context.lineTo(x, groundY);
                context.stroke();
            }
            for (let y = 16; y < groundY; y += 32) {
                context.beginPath();
                context.moveTo(0, y);
                context.lineTo(width, y);
                context.stroke();
            }

            context.strokeStyle = 'rgba(52, 211, 153, 0.72)';
            context.lineWidth = 1.5;
            context.shadowColor = '#34d399';
            context.shadowBlur = 10;
            context.beginPath();
            context.moveTo(0, groundY);
            context.lineTo(width, groundY);
            context.stroke();
            context.shadowBlur = 0;

            context.setLineDash([4, 5]);
            const trajectory = context.createLinearGradient(start.x, start.y, target.x, target.y);
            trajectory.addColorStop(0, '#34d399');
            trajectory.addColorStop(0.55, '#22d3ee');
            trajectory.addColorStop(1, '#fbbf24');
            context.strokeStyle = trajectory;
            context.lineWidth = 2.5;
            context.shadowColor = '#10b981';
            context.shadowBlur = 9;
            context.beginPath();
            for (let step = 0; step <= 40; step++) {
                const point = pointAt(flightTime * step / 40);
                if (step === 0) context.moveTo(point.x, point.y);
                else context.lineTo(point.x, point.y);
            }
            context.stroke();
            context.shadowBlur = 0;
            context.setLineDash([]);

            context.fillStyle = 'rgba(16, 185, 129, 0.14)';
            context.beginPath();
            context.arc(target.x, target.y, targetRadius, 0, Math.PI * 2);
            context.fill();
            [targetRadius, targetRadius * 1.55, targetRadius * 2.05].forEach((radius, index) => {
                context.beginPath();
                context.strokeStyle = index === 1 ? 'rgba(34, 211, 238, 0.6)' : '#34d399';
                context.lineWidth = index === 0 ? 2 : 1;
                context.setLineDash(index === 2 ? [2, 4] : []);
                context.shadowColor = index === 1 ? '#22d3ee' : '#10b981';
                context.shadowBlur = index === 0 ? 12 : 5;
                context.arc(target.x, target.y, radius, 0, Math.PI * 2);
                context.stroke();
            });
            context.setLineDash([]);
            context.shadowBlur = 0;
            context.strokeStyle = 'rgba(251, 191, 36, 0.72)';
            context.beginPath();
            context.moveTo(target.x - targetRadius * 2.7, target.y);
            context.lineTo(target.x + targetRadius * 2.7, target.y);
            context.moveTo(target.x, target.y - targetRadius * 2.7);
            context.lineTo(target.x, target.y + targetRadius * 2.7);
            context.stroke();
            context.fillStyle = '#fbbf24';
            context.font = '600 9px monospace';
            context.fillText('TARGET', target.x - 18, target.y - targetRadius * 2.3);

            context.fillStyle = '#22d3ee';
            context.shadowColor = '#22d3ee';
            context.shadowBlur = 14;
            context.beginPath();
            context.arc(start.x, start.y, 7 * scale, 0, Math.PI * 2);
            context.fill();
            if (projectile) {
                const current = pointAt(flightTime * projectile.progress);
                const orb = context.createRadialGradient(current.x - 2, current.y - 2, 1, current.x, current.y, 12 * scale);
                orb.addColorStop(0, '#ecfdf5');
                orb.addColorStop(0.35, '#34d399');
                orb.addColorStop(1, 'rgba(16, 185, 129, 0)');
                context.fillStyle = orb;
                context.beginPath();
                context.arc(current.x, current.y, 12 * scale, 0, Math.PI * 2);
                context.fill();
            }
            context.shadowBlur = 0;

            return {
                targetRadius,
                landingPoint: pointAt(flightTime),
                target
            };
        };

        const renderTrajectory = () => {
            const angle = Number(launchAngle.value);
            launchAngleOutput.value = `${angle}°`;
            launchAngleOutput.textContent = `${angle}°`;
            drawScene(angle);
        };

        const trajectoryCard = trajectoryCanvas.closest('.trajectory-card');
        const labScoreBadge = document.getElementById('labScoreBadge');
        let hitCount = 0;
        trajectoryCanvas.style.cursor = 'pointer';
        trajectoryCanvas.addEventListener('click', () => launchButton.click());

        launchAngle.addEventListener('input', renderTrajectory);
        launchButton.addEventListener('click', () => {
            if (isAnimating) return;
            const angle = Number(launchAngle.value);
            const scene = drawScene(angle);
            if (!scene) return;

            const hit = Math.abs(scene.landingPoint.y - scene.target.y) <= scene.targetRadius;
            const finishShot = () => {
                isAnimating = false;
                launchButton.disabled = false;
                launchButton.innerHTML = 'Fire Shot <span aria-hidden="true">↗</span>';
                trajectoryStatus.textContent = hit
                    ? 'Bullseye. Direct hit on target.'
                    : 'Missed the ring—adjust launch angle and fire again.';
                if (hit) {
                    hitCount += 1;
                    if (labScoreBadge) {
                        labScoreBadge.textContent = `HITS: ${String(hitCount).padStart(2, '0')}`;
                    }
                    if (typeof spawnCanvasBurst === 'function' && trajectoryCard) {
                        const cr = trajectoryCanvas.getBoundingClientRect();
                        spawnCanvasBurst(cr.left + cr.width * 0.78, cr.top + cr.height * 0.62, 16);
                    }
                    if (trajectoryCard) {
                        trajectoryCard.classList.remove('is-hit');
                        void trajectoryCard.offsetWidth;
                        trajectoryCard.classList.add('is-hit');
                        window.setTimeout(() => trajectoryCard.classList.remove('is-hit'), 800);
                    }
                }
                drawScene(angle);
            };

            if (reducedMotion.matches) {
                finishShot();
                return;
            }

            isAnimating = true;
            launchButton.disabled = true;
            launchButton.textContent = 'In flight…';
            trajectoryStatus.textContent = 'Projectile launched.';
            const startedAt = performance.now();
            const animate = now => {
                const progress = Math.min((now - startedAt) / 700, 1);
                drawScene(angle, { progress });
                if (progress < 1) {
                    animationFrame = requestAnimationFrame(animate);
                } else {
                    animationFrame = 0;
                    finishShot();
                }
            };
            animationFrame = requestAnimationFrame(animate);
        });

        if ('ResizeObserver' in window) {
            const resizeObserver = new ResizeObserver(() => {
                if (!isAnimating) renderTrajectory();
            });
            resizeObserver.observe(trajectoryCanvas);
        } else {
            window.addEventListener('resize', () => {
                if (!isAnimating) renderTrajectory();
            }, { passive: true });
        }

        renderTrajectory();
        window.addEventListener('pagehide', () => {
            if (animationFrame) cancelAnimationFrame(animationFrame);
        }, { once: true });
    }
    initTrajectoryLab();

    // Mobile navbar: close on link click or Escape key
    const navbarCollapseEl = document.getElementById('navbarNav');
    const navbarToggle = document.querySelector('.navbar-toggler');
    if (navbarCollapseEl && navbarToggle) {
        const closeMobileNav = () => {
            if (!navbarCollapseEl.classList.contains('show')) return;
            if (typeof bootstrap !== 'undefined') {
                bootstrap.Collapse.getOrCreateInstance(navbarCollapseEl).hide();
            } else {
                navbarCollapseEl.classList.remove('show');
                navbarToggle.setAttribute('aria-expanded', 'false');
            }
        };
        if (typeof bootstrap === 'undefined') {
            navbarToggle.addEventListener('click', () => {
                const isOpen = navbarCollapseEl.classList.toggle('show');
                navbarToggle.setAttribute('aria-expanded', String(isOpen));
            });
        }
        navbarCollapseEl.querySelectorAll('.nav-link, .btn').forEach(link => {
            link.addEventListener('click', function() {
                if (!navbarCollapseEl.classList.contains('show')) return;

                closeMobileNav();
                const href = this.getAttribute('href') || '';
                if (href.startsWith('#') && href.length > 1) {
                    const target = document.querySelector(href);
                    const heading = target && target.querySelector('h1, h2');
                    if (heading) {
                        heading.setAttribute('tabindex', '-1');
                        heading.focus({ preventScroll: true });
                    }
                }
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navbarCollapseEl.classList.contains('show')) {
                e.preventDefault();
                const toggler = document.querySelector('[data-bs-target="#navbarNav"]');
                closeMobileNav();
                if (toggler) {
                    const restoreFocus = (attempt = 0) => {
                        if (navbarCollapseEl.classList.contains('collapsing')) {
                            window.setTimeout(() => restoreFocus(attempt), 50);
                            return;
                        }
                        toggler.focus({ preventScroll: true });
                        if (document.activeElement !== toggler && attempt < 5) {
                            window.setTimeout(() => restoreFocus(attempt + 1), 50);
                        }
                    };
                    window.setTimeout(() => restoreFocus(), 50);
                }
            }
        });
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // If it's an external link or just '#', let default browser behavior handle it
            if (!href.startsWith('#') || href.length === 1) {
                return; // Let the browser handle external links or empty anchors
            }

            e.preventDefault(); // Prevent default only for valid internal smooth scrolls

            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        });
    });

    // Project data with real app store images
    const projects = {
        "ultimate-profiler": {
            title: "Ultimate Profiler",
            description: "A powerful, easy-to-use in-game profiler that shows real-time FPS, frame time, memory, and performance stats. It's fully compatible with all render pipelines (Built-in, URP, HDRP) and platforms (Desktop, Mobile, WebGL), helping you debug and optimize any Unity project with ease. Features a customizable, draggable UI, one-click setup, and performance data export.",
            images: [
                "assets/images/Ultimate Profiler/Screenshot 2025-12-09 004009.png",
                "assets/images/Ultimate Profiler/Screenshot 2025-12-09 004010.png",
                "assets/images/Ultimate Profiler/Card image.webp"
            ],
            storeLink: "https://assetstore.unity.com/preview/349284/1192896", // Asset Store Link
            tags: ["Unity", "C#", "Asset Store"]
        },
        "customize-books": {
            title: "Customize Books (Web Platform)",
            description: "A web-based platform that allows users to register, issue books, view available books, and customize their reading experience. Key Features: User authentication, book search, customization options, online reading. (In Progress)",
            images: [
                "assets/images/customize-books/icon.svg",
                "assets/images/customize-books/screenshot1.svg",
                "assets/images/customize-books/screenshot2.svg"
            ],
            // This project doesn't have app links, so keeping a general link if any, or removing.

            tags: ["HTML", "CSS", "JavaScript", "Firebase"]
        },
        "box-blast": {
            title: "Rescue Box: Water Puzzle Game (Box Blast)",
            description: "A physics puzzle experience published as Rescue Box: Water Puzzle Game. The project was previously known as Box Blast - Target Shooter during development.",
            images: [
                "assets/images/box-blast/icon.webp", // icon
                "assets/images/box-blast/screenshot1.webp",
                "assets/images/box-blast/screenshot2.webp",
                "assets/images/box-blast/screenshot3.webp",
                "assets/images/box-blast/screenshot4.webp",
                "assets/images/box-blast/screenshot5.webp",
                "assets/images/box-blast/screenshot6.webp",
                "assets/images/box-blast/screenshot7.webp",
                "assets/images/box-blast/screenshot8.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.dds.boxblastshooter",
                ios: "https://apps.apple.com/ph/app/rescue-box-water-puzzle-game/id6739194972"
            },
            tags: ["Unity", "C#"]
        },
        "flip-the-tile": {
            title: "Flip The Tile - Matching Game",
            description: "A memory-based puzzle game challenging players with time-based matching tasks. Available on Google Play Store.",
            images: [
                "assets/images/flip-the-tile/icon.webp", // icon
                "assets/images/flip-the-tile/screenshot1.webp",
                "assets/images/flip-the-tile/screenshot2.webp",
                "assets/images/flip-the-tile/screenshot3.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.hiru.flipthetile",
                ios: "https://apps.apple.com/ph/app/flip-the-tile-matching-game/id6464108409"
            },
            tags: ["Unity", "C#", "Mobile", "Puzzle", "Memory"]
        },
        "final-fight": {
            title: "Bird vs Dragon: Sky Fight 3D (Final Fight)",
            description: "Experience Epic Combat. Game contains beautiful story about birds and dragon fight. You will act as bird in this game and your goal is to save bird from dragon attacks of different types to win the level and save birds family.",
            images: [
                "assets/images/final-fight/icon.webp", // icon
                "assets/images/final-fight/screenshot1.webp",
                "assets/images/final-fight/screenshot2.webp",
                "assets/images/final-fight/screenshot3.webp",
                "assets/images/final-fight/screenshot4.webp",
                "assets/images/final-fight/screenshot5.webp",
                "assets/images/final-fight/screenshot6.webp",
                "assets/images/final-fight/screenshot7.webp",
                "assets/images/final-fight/screenshot8.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.dayd.birdvsdragon",
                ios: "https://apps.apple.com/ph/app/final-fight-action-battle/id6503291841"
            },
            tags: ["Unity", "C#"]
        },
        "pop-the-ball": {
            title: "Pop The Ball - Puzzle Quest",
            description: "A physics-based puzzle game where players solve challenging levels by strategically popping balls.",
            images: [
                "assets/images/pop-the-ball/icon.webp", // icon
                "assets/images/pop-the-ball/screenshot1.webp",
                "assets/images/pop-the-ball/screenshot2.webp",
                "assets/images/pop-the-ball/screenshot3.webp",
                "assets/images/pop-the-ball/screenshot4.webp",
                "assets/images/pop-the-ball/screenshot5.webp",
                "assets/images/pop-the-ball/screenshot6.webp",
                "assets/images/pop-the-ball/screenshot7.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.dayd.poptheball",
                ios: "https://apps.apple.com/ph/app/pop-the-ball-match-puzzle/id6469126543"
            },
            tags: ["Unity", "C#"]
        },
        "3d-maze": {
            title: "3D Maze - Relaxing Puzzle",
            description: "An immersive 3D puzzle game where players navigate through complex mazes designed for a relaxing experience.",
            images: [
                "assets/images/3d-maze/icon.jpg", // icon
                "assets/images/3d-maze/screenshot1.jpg",
                "assets/images/3d-maze/screenshot2.jpg",
                "assets/images/3d-maze/screenshot3.jpg",
                "assets/images/3d-maze/screenshot4.jpg",
                "assets/images/3d-maze/screenshot5.jpg"
            ],
            appLinks: {
                ios: "https://apps.apple.com/ph/app/3d-maze-relaxing-puzzle/id6480049890"
            },
            tags: ["Unity", "C#"]
        },
        "rope-toss-twisted": {
            title: "Rope Toss Twisted: Flip Master",
            description: "A physics-driven game where players master the art of rope tossing and flipping through various challenges.",
            images: [
                "assets/images/rope-toss-twisted/icon.webp", // icon
                "assets/images/rope-toss-twisted/screenshot1.webp",
                "assets/images/rope-toss-twisted/screenshot2.webp",
                "assets/images/rope-toss-twisted/screenshot3.webp",
                "assets/images/rope-toss-twisted/screenshot4.webp",
                "assets/images/rope-toss-twisted/screenshot5.webp",
                "assets/images/rope-toss-twisted/screenshot6.webp",
                "assets/images/rope-toss-twisted/screenshot7.webp",
                "assets/images/rope-toss-twisted/screenshot8.webp",
                "assets/images/rope-toss-twisted/screenshot9.webp",
                "assets/images/rope-toss-twisted/screenshot10.webp",
                "assets/images/rope-toss-twisted/screenshot11.webp",
                "assets/images/rope-toss-twisted/screenshot12.webp",
                "assets/images/rope-toss-twisted/screenshot13.webp",
                "assets/images/rope-toss-twisted/screenshot14.webp",
                "assets/images/rope-toss-twisted/screenshot15.webp",
                "assets/images/rope-toss-twisted/screenshot16.webp",
                "assets/images/rope-toss-twisted/screenshot17.webp",
                "assets/images/rope-toss-twisted/screenshot18.webp",
                "assets/images/rope-toss-twisted/screenshot19.webp",
                "assets/images/rope-toss-twisted/screenshot20.webp",
                "assets/images/rope-toss-twisted/screenshot21.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.dds.ropetosspuzzle",
                ios: "https://apps.apple.com/ph/app/rope-toss-twisted-flip-master/id6740608262"
            },
            tags: ["Unity", "C#"]
        },
        "one-line-draw-it": {
            title: "One Line - Draw It Puzzle Game",
            description: "A captivating puzzle game that challenges players to connect all the dots on a grid with a single continuous line without lifting their finger or retracing their path. Features various levels and increasing difficulty.",
            images: [
                "assets/images/one-line-draw-it/icon.webp", // icon
                "assets/images/one-line-draw-it/screenshot1.webp",
                "assets/images/one-line-draw-it/screenshot2.webp",
                "assets/images/one-line-draw-it/screenshot3.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.dds.onelinedraw",
                ios: "https://apps.apple.com/ph/app/one-line-draw-it-puzzle-game/id6743704252"
            },
            tags: ["Unity", "C#", "Mobile", "Puzzle"]
        },
        "balls-vs-walls": {
            title: "Balls Vs Walls - Slingshot",
            description: "An arcade-style game where players launch balls using a slingshot mechanism to break down walls.",
            images: [
                "assets/images/balls-vs-walls/icon.jpg", // icon
                "assets/images/balls-vs-walls/screenshot1.png",
                "assets/images/balls-vs-walls/screenshot2.png",
                "assets/images/balls-vs-walls/screenshot3.png",
                "assets/images/balls-vs-walls/screenshot4.png"
            ],
            appLinks: {
                taptap: "https://www.taptap.io/app/33592300"
            },
            tags: ["Unity", "C#"]
        },
        "fill-the-board": {
            title: "Fill The Board - Brain Games",
            description: "A strategic puzzle game that challenges players with logical placement tasks to fill the board.",
            images: [
                "assets/images/fill-the-board/icon.svg"
            ],

            tags: ["Unity", "C#"]
        },
        "shoot-the-ball": {
            title: "Shoot The Ball - Physics Game",
            description: "A mobile physics game built around aiming, trajectory control, ricochets, and clearing obstacle layouts. The project repository is available on GitHub.",
            images: ["assets/images/shoot-the-ball-cover.svg"],
            imageAlt: "Illustrated project cover with a ball trajectory and geometric targets",
            githubLink: "https://github.com/ddsproducts/Shoot-The-Ball---Physics-Game",
            tags: ["Unity", "C#", "Physics", "Mobile"]
        },
        "cannon-shooter": {
            title: "Cannon Shooter - Smash It All",
            description: "A physics destruction puzzle: aim a cannon with limited ammunition, target weak points, and bring structures down through impact and chain reactions.",
            images: [
                "assets/images/cannon-shooter/screenshot1.webp",
                "assets/images/cannon-shooter/screenshot2.webp",
                "assets/images/cannon-shooter/screenshot3.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.daydreamsoft.cannonshooter",
                ios: "https://apps.apple.com/us/app/cannon-shooter-smash-it-all/id6793015217"
            },
            tags: ["Unity", "C#", "Physics", "Android", "iOS"]
        },
        "jigsaw-puzzle-3d": {
            title: "Jigsaw Puzzle 3D Brain Game",
            description: "A mobile puzzle collection with classic 2D picture puzzles, circular boards, and 3D assemblies that players can rotate freely.",
            images: [
                "assets/images/jigsaw-puzzle-3d/screenshot1.webp",
                "assets/images/jigsaw-puzzle-3d/screenshot2.webp",
                "assets/images/jigsaw-puzzle-3d/screenshot3.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.daydreamsoft.jigsaw3d",
                ios: "https://apps.apple.com/mw/app/jigsaw-puzzle-3d-brain-game/id6766513047"
            },
            tags: ["Unity", "C#", "2D / 3D", "Android", "iOS"]
        },
        "cruzado-domino": {
            title: "Cruzado Domino",
            description: "Client multiplayer domino project. Contributions documented in the project archive include Photon PUN networking, board-state synchronization, turn validation, and match flow.",
            images: ["assets/images/cruzado-domino-cover.svg"],
            imageAlt: "Illustrated cover showing domino tiles on a game board",
            githubLink: "https://github.com/debuggerdev24/Cruzado-Domino",
            tags: ["Client Work", "Unity", "C#", "Photon PUN", "Multiplayer"]
        },
        "my-readologist": {
            title: "My Readologist",
            description: "Client Unity mobile reading app work, including responsive reading controls, interactive page turns, and a local library experience.",
            images: [
                "assets/images/my-readologist/screenshot1.webp",
                "assets/images/my-readologist/screenshot2.webp",
                "assets/images/my-readologist/screenshot3.webp",
                "assets/images/my-readologist/screenshot4.webp"
            ],
            appLinks: {
                android: "https://play.google.com/store/apps/details?id=com.myreadologist.app",
                ios: "https://apps.apple.com/us/app/my-readologist/id6748661004"
            },
            tags: ["Client Work", "Unity", "C#", "Mobile App", "Education"]
        },
        "onyourleft": {
            title: "OnYourLeft",
            description: "Co-developed mobile GPS mapping and route utility with responsive Unity Canvas interfaces.",
            images: ["assets/images/onyourleft-cover.svg"],
            imageAlt: "Illustrated cover showing a route across a map with a location pin",
            githubLink: "https://github.com/manish-makwana/onyourleft",
            tags: ["Client Work", "Unity", "C#", "GPS", "Mapping"]
        },
        "goat-dash": {
            title: "Goat Dash / Goat Race",
            description: "3D runner project built in Unity's Built-in Render Pipeline, with touch controls, procedural hurdles, and power-up systems.",
            images: ["assets/images/goat-dash-cover.svg"],
            imageAlt: "Illustrated cover showing a goat jumping over a runner obstacle",
            tags: ["Client Work", "Unity", "C#", "3D", "Runner"]
        },
        "buzz-bomb-jiggling": {
            title: "Buzz Bomb Jiggling",
            description: "A 3D fishing game with connected systems for fish behavior, boat travel, and a fish-preparation mini-game. Client gameplay and systems work documented in the project archive.",
            images: [
                "assets/images/buzz-bomb-jiggling/icon.webp",
                "assets/images/buzz-bomb-jiggling/screenshot1.webp",
                "assets/images/buzz-bomb-jiggling/screenshot2.webp",
                "assets/images/buzz-bomb-jiggling/screenshot3.webp"
            ],
            playStoreLink: "https://play.google.com/store/apps/details?id=com.BuzzBomb.BuzzBombJigging",
            imageAlt: "Buzz Bomb Jigging gameplay screenshot",
            tags: ["Client Work", "Unity", "C#", "3D", "Fishing Systems"]
        },
        "vus-aim-duel": {
            title: "VUS / Raphael Aim Duel",
            description: "A competitive aim-training duel project with target hit registration, synchronized audio state, and live leaderboards. Gameplay development documented in the project archive. Client repository and build are private.",
            images: ["assets/images/vus-aim-duel-cover.svg"],
            imageAlt: "Illustrated target reticle representing a private competitive aim-duel project (illustration, not product screenshot)",
            tags: ["Client Work", "Unity", "C#", "PlayFab"]
        },
        "clitheroe-golf": {
            title: "Golf Course Simulation - Architecture",
            description: "Pre-production systems design for a real-world golf course simulation, covering the mobile game, streamed course content, backend services, and club reporting. Technical architecture and gameplay systems design. This project is presented as planning and specification work, not as a shipped or playable game.",
            images: ["assets/images/clitheroe-golf-cover.svg"],
            imageAlt: "Illustrated systems map for a golf simulation architecture project (illustration, not product screenshot)",
            tags: ["Client Work", "Architecture", "Unity", "Systems"]
        },
        "snowball-demo": {
            title: "Snowball Demo",
            description: "3D snowball physics and battle prototype exploring deformable snow terrain and ball interactions.",
            images: [
                "assets/images/snowball-demo/icon.jpg",
                "assets/images/snowball-demo/screenshot1.jpg",
                "assets/images/snowball-demo/screenshot2.jpg",
                "assets/images/snowball-demo/screenshot3.jpg",
                "assets/images/snowball-demo/screenshot4.jpg"
            ],
            playStoreLink: "https://play.google.com/store/apps/details?id=com.daydreamsoft.snowball3d",
            appStoreLink: "https://apps.apple.com/us/app/snowball-fight-battle-game-3d/id6763222645",
            imageAlt: "Snowball Fight: Battle Game 3D screenshot",
            tags: ["Prototype", "Unity", "Physics", "3D"]
        },
        "test-firebase": {
            title: "Test Firebase",
            description: "An Android testbed created to validate Firebase Cloud Messaging and Analytics integrations. Integration validation for push notifications and analytics. The archive documents an Android APK build from November 2025.",
            images: ["assets/images/test-firebase-cover.svg"],
            imageAlt: "Illustrated mobile test console representing Firebase integration validation (illustration, not product screenshot)",
            tags: ["Tools", "Python", "SQLite", "Firebase"]
        },
        "ai-chat-archive": {
            title: "AI Chat Archive",
            description: "A local-first archive and search tool for organizing AI conversations across multiple platforms. Engineering work documented in the project archive includes import and normalization workflows, searchable indexing, and secrets hygiene checks.",
            images: ["assets/images/ai-chat-archive-cover.svg"],
            imageAlt: "Illustrated search interface representing the AI conversation archive tool (illustration, not product screenshot)",
            tags: ["Tools", "Python", "SQLite", "Search"]
        }
    };

    // Function to populate the project modal with project data
    function populateProjectModal(project, modalElement) {
        const modalTitle = modalElement.querySelector('.modal-title');
        const projectDescription = modalElement.querySelector('.project-description');
        const projectCarouselInner = modalElement.querySelector('.carousel-inner');
        let projectLinkContainer = modalElement.querySelector('.project-link-container');

        // Set modal title and description
        modalTitle.textContent = project.title;

        projectDescription.replaceChildren(document.createTextNode(project.description));
        const tagsElement = document.createElement('div');
        tagsElement.classList.add('project-tags', 'mb-3');
        if (project.tags) {
            project.tags.forEach(tag => {
                const tagElement = document.createElement('span');
                tagElement.classList.add('project-tag');
                tagElement.textContent = tag;
                tagsElement.appendChild(tagElement);
            });
        }
        projectDescription.appendChild(tagsElement);

        // Clear and create link container if it doesn't exist
        if (projectLinkContainer) {
            projectLinkContainer.replaceChildren(); // Clear previous links
        } else {
            projectLinkContainer = document.createElement('div');
            projectLinkContainer.classList.add('project-link-container', 'mt-3', 'd-flex', 'flex-wrap', 'gap-2');
            projectDescription.after(projectLinkContainer); // Insert after the description
        }

        // Dynamically create and add link buttons
        const createLinkButton = (href, text, iconClass, btnClass, ariaLabel) => {
            const linkBtn = document.createElement('a');
            linkBtn.href = href;
            linkBtn.target = "_blank";
            linkBtn.rel = "noopener noreferrer"; // Security best practice for external links
            linkBtn.classList.add('btn', btnClass, 'd-inline-flex', 'align-items-center');
            linkBtn.setAttribute('aria-label', ariaLabel);
            linkBtn.innerHTML = `<i class="${iconClass} me-2"></i> ${text}`;
            return linkBtn;
        };

        if (project.storeLink && project.storeLink !== '#') {
            projectLinkContainer.appendChild(createLinkButton(project.storeLink, 'View on Asset Store', 'fas fa-store', 'btn-primary', `View ${project.title} on the Unity Asset Store`));
        }

        if (project.appLinks) {
            if (project.appLinks.android) {
                projectLinkContainer.appendChild(createLinkButton(project.appLinks.android, 'Google Play', 'fab fa-google-play', 'btn-success', `View ${project.title} on Google Play`));
            }
            if (project.appLinks.ios) {
                projectLinkContainer.appendChild(createLinkButton(project.appLinks.ios, 'App Store', 'fab fa-apple', 'btn-dark', `View ${project.title} on the App Store`));
            }
            if (project.appLinks.taptap) {
                projectLinkContainer.appendChild(createLinkButton(project.appLinks.taptap, 'Tap Tap', 'fas fa-mobile-alt', 'btn-danger', `View ${project.title} on Tap Tap`));
            }
        }
        if (project.githubLink) {
            projectLinkContainer.appendChild(createLinkButton(project.githubLink, 'GitHub', 'fab fa-github', 'btn-outline-light', `View ${project.title} source on GitHub`));
        }

        // Hide container if no links are present
        projectLinkContainer.style.display = projectLinkContainer.hasChildNodes() ? 'flex' : 'none';

        // Populate carousel + thumbnail strip
        projectCarouselInner.replaceChildren();
        const thumbStrip = modalElement.querySelector('#modalThumbnailStrip');
        if (thumbStrip) {
            thumbStrip.replaceChildren();
            thumbStrip.scrollLeft = 0;
        }

        project.images.forEach((imgSrc, index) => {
            const carouselItem = document.createElement('div');
            carouselItem.classList.add('carousel-item');
            if (index === 0) carouselItem.classList.add('active');

            const img = document.createElement('img');
            img.className = 'd-block w-100';
            img.alt = project.imageAlt || `${project.title} Screenshot ${index + 1}`;
            // Implement lazy loading for modal images
            if (index === 0) {
                img.src = imgSrc; // Load the first image immediately
            } else {
                img.dataset.src = imgSrc; // Defer loading of other images
            }

            carouselItem.appendChild(img);
            projectCarouselInner.appendChild(carouselItem);

            if (thumbStrip && project.images.length > 1) {
                const thumbBtn = document.createElement('button');
                thumbBtn.type = 'button';
                thumbBtn.className = `gallery-thumb-btn${index === 0 ? ' active' : ''}`;
                thumbBtn.setAttribute('aria-label', `View screenshot ${index + 1}`);
                thumbBtn.setAttribute('data-bs-target', '#projectCarousel');
                thumbBtn.setAttribute('data-bs-slide-to', String(index));

                const thumbImg = document.createElement('img');
                thumbImg.src = imgSrc;
                thumbImg.alt = '';
                thumbImg.loading = 'lazy';
                thumbBtn.appendChild(thumbImg);
                thumbStrip.appendChild(thumbBtn);
            }
        });

        const hasMultipleImages = project.images.length > 1;
        modalElement.querySelectorAll('.gallery-nav-btn').forEach(button => {
            button.classList.toggle('d-none', !hasMultipleImages);
        });
        if (thumbStrip) {
            thumbStrip.classList.toggle('d-none', !hasMultipleImages);
        }
    }

    // Project Modal Logic
    const projectModal = document.getElementById('projectModal');
    let lastFocusedElement;
    const projectCarouselEl = document.getElementById('projectCarousel');
    const slideCounterEl = document.getElementById('modalSlideCounter');

    function prepareProjectModal(button) {
        const projectContainer = button.closest('[data-project]');
        if (!projectContainer) return false;

        const project = projects[projectContainer.dataset.project];
        if (!project) return false;

        lastFocusedElement = button;
        populateProjectModal(project, projectModal);
        if (slideCounterEl) {
            slideCounterEl.textContent = project.images.length > 0 ? `1 / ${project.images.length}` : '0 / 0';
        }
        return true;
    }

    function setProjectSlide(index) {
        if (!projectCarouselEl) return;
        const slides = Array.from(projectCarouselEl.querySelectorAll('.carousel-item'));
        if (!slides.length) return;

        const activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            slide.classList.toggle('active', slideIndex === activeIndex);
            if (slideIndex === activeIndex) {
                const image = slide.querySelector('img[data-src]');
                if (image) {
                    image.src = image.dataset.src;
                    image.removeAttribute('data-src');
                }
            }
        });

        projectModal.querySelectorAll('#modalThumbnailStrip .gallery-thumb-btn').forEach((button, buttonIndex) => {
            button.classList.toggle('active', buttonIndex === activeIndex);
            button.setAttribute('aria-current', String(buttonIndex === activeIndex));
        });
        if (slideCounterEl) {
            slideCounterEl.textContent = `${activeIndex + 1} / ${slides.length}`;
        }
    }

    function focusModalContent() {
        const firstFocusable = projectModal.querySelector('.btn-close, button, [href]');
        if (firstFocusable) firstFocusable.focus();
    }

    function openFallbackModal(button) {
        if (!prepareProjectModal(button)) return;

        setProjectSlide(0);
        projectModal.classList.add('show');
        projectModal.style.display = 'block';
        projectModal.setAttribute('aria-hidden', 'false');
        projectModal.setAttribute('aria-modal', 'true');
        document.body.classList.add('modal-open');
        focusModalContent();
    }

    function closeFallbackModal() {
        projectModal.classList.remove('show');
        projectModal.style.display = 'none';
        projectModal.setAttribute('aria-hidden', 'true');
        projectModal.removeAttribute('aria-modal');
        document.body.classList.remove('modal-open');
        if (lastFocusedElement) lastFocusedElement.focus();
    }

    projectModal.addEventListener('show.bs.modal', function (event) {
        const button = event.relatedTarget;
        if (!button) return;
        prepareProjectModal(button);
    });

    if (!hasBootstrap) {
        document.querySelectorAll('[data-bs-toggle="modal"][data-bs-target="#projectModal"]').forEach(button => {
            button.addEventListener('click', () => openFallbackModal(button));
        });

        projectModal.addEventListener('click', event => {
            if (event.target === projectModal || event.target.closest('[data-bs-dismiss="modal"]')) {
                closeFallbackModal();
            }
        });

        projectModal.addEventListener('click', event => {
            const thumbnail = event.target.closest('[data-bs-slide-to]');
            const control = event.target.closest('[data-bs-slide]');
            if (!thumbnail && !control) return;

            event.preventDefault();
            if (thumbnail) {
                setProjectSlide(Number(thumbnail.dataset.bsSlideTo));
            } else {
                const currentIndex = Array.from(projectCarouselEl.querySelectorAll('.carousel-item'))
                    .findIndex(slide => slide.classList.contains('active'));
                setProjectSlide(currentIndex + (control.dataset.bsSlide === 'next' ? 1 : -1));
            }
        });
    }

    // Register a single focus-trap + ArrowLeft/ArrowRight handler for the modal
    if (projectCarouselEl) {
        projectCarouselEl.addEventListener('slid.bs.carousel', function (e) {
            const total = projectCarouselEl.querySelectorAll('.carousel-item').length;
            if (slideCounterEl && total > 0) {
                slideCounterEl.textContent = `${e.to + 1} / ${total}`;
            }
            document.querySelectorAll('#modalThumbnailStrip .gallery-thumb-btn').forEach((btn, idx) => {
                const isActive = idx === e.to;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-current', String(isActive));
                if (isActive && typeof btn.scrollIntoView === 'function') {
                    btn.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
                }
            });
        });
    }

    projectModal.addEventListener('keydown', function (e) {
        if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && projectCarouselEl) {
            if (hasBootstrap) {
                const carousel = bootstrap.Carousel.getOrCreateInstance(projectCarouselEl);
                if (e.key === 'ArrowLeft') carousel.prev();
                if (e.key === 'ArrowRight') carousel.next();
            } else {
                const currentIndex = Array.from(projectCarouselEl.querySelectorAll('.carousel-item'))
                    .findIndex(slide => slide.classList.contains('active'));
                setProjectSlide(currentIndex + (e.key === 'ArrowRight' ? 1 : -1));
            }
            e.preventDefault();
            return;
        }
        if (e.key === 'Escape' && !hasBootstrap) {
            closeFallbackModal();
            return;
        }
        if (e.key !== 'Tab') return;
        const focusableElements = projectModal.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements.length) return;
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            }
        } else if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
        }
    });

    // Lazy load images within the carousel once the modal is shown
    projectModal.addEventListener('shown.bs.modal', function () {
        const imagesToLoad = projectModal.querySelectorAll('img[data-src]');
        imagesToLoad.forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });

        focusModalContent();
    });

    projectModal.addEventListener('hidden.bs.modal', function () {
        // Return focus to the element that was focused before the modal opened
        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }
    });

    // Purposeful section reveals; content stays visible when motion is disabled or unsupported.
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            '.skill-card, .project-card, .featured-project, .timeline-item, .build-note, .about-note, .about-mini-card, .contact-note, #about .card, #info .card, #contact .card'
        );
        revealTargets.forEach((el, index) => {
            el.setAttribute('data-reveal', '');
            el.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
        });
        document.body.classList.add('motion-ready');
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.setAttribute('data-revealed', 'true');
                    window.setTimeout(() => {
                        entry.target.style.removeProperty('transition-delay');
                    }, 650);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

        revealTargets.forEach(el => {
            el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(el);
        });
    }

    // Back to Top Button
    const backToTopButton = document.getElementById('back-to-top');
    if (backToTopButton) {
        const toggleBackToTop = () => {
            backToTopButton.classList.toggle('visible', window.scrollY > 300);
        };
        toggleBackToTop();
        window.addEventListener('scroll', toggleBackToTop, { passive: true });
        backToTopButton.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // Cursor spotlight & dynamic 3D micro-tilt for surface tiles (pointer/hover devices only)
    if (matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.service-card, .skill-card, .project-card, .featured-project, .timeline-item, .build-note, .about-mini-card, .contact-note, .card.bg-secondary').forEach(card => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                const lx = e.clientX - rect.left;
                const ly = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${lx}px`);
                card.style.setProperty('--mouse-y', `${ly}px`);
                if (!prefersReducedMotion && (card.classList.contains('project-card') || card.classList.contains('skill-card') || card.classList.contains('about-mini-card') || card.closest('#info'))) {
                    const rx = (((ly / rect.height) - 0.5) * -4.2).toFixed(2);
                    const ry = (((lx / rect.width) - 0.5) * 4.2).toFixed(2);
                    card.style.setProperty('--card-rx', `${rx}deg`);
                    card.style.setProperty('--card-ry', `${ry}deg`);
                }
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--card-rx', '0deg');
                card.style.setProperty('--card-ry', '0deg');
            });
        });
    }

    // Project category filter pills + live search + result count & empty state
    const filterPills = document.querySelectorAll('.filter-pill');
    const searchInput = document.getElementById('projectSearch');
    const projectCols = document.querySelectorAll('#otherProjectsGrid .project-col');
    const resultCountEl = document.getElementById('projectResultCount');
    const noProjectsEl = document.getElementById('noProjectsMessage');
    const resetFiltersBtn = document.getElementById('resetProjectFilters');
    let activeFilter = 'all';

    function applyProjectFilters(animateVisible = false) {
        const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
        let visibleCount = 0;

        projectCols.forEach(col => {
            const title = (col.querySelector('.card-title')?.textContent || '').toLowerCase();
            const desc = (col.querySelector('.card-text')?.textContent || '').toLowerCase();
            const tags = Array.from(col.querySelectorAll('.project-tag')).map(t => t.textContent.toLowerCase());

            const isUnity = tags.some(t => t.includes('unity') || t.includes('c#') || t.includes('mobile') || t.includes('3d'));
            const isWeb = tags.some(t => t.includes('html') || t.includes('javascript') || t.includes('css'));
            const category = col.querySelector('.project-card')?.dataset.projectCategory;
            const matchesCategory = activeFilter === 'all' || (activeFilter === 'unity' && (category === 'game' || (!category && isUnity))) || (activeFilter === 'web' && (category === 'web' || (!category && isWeb))) || (activeFilter === 'tools' && category === 'tools');
            const matchesSearch = !query || title.includes(query) || desc.includes(query) || tags.some(t => t.includes(query));
            const isVisible = matchesCategory && matchesSearch;

            col.classList.toggle('d-none', !isVisible);
            col.classList.remove('is-filtering-in');
            col.style.removeProperty('animation-delay');
            if (isVisible) {
                if (animateVisible && !prefersReducedMotion) {
                    void col.offsetWidth;
                    col.style.animationDelay = `${Math.min(visibleCount, 8) * 30}ms`;
                    col.classList.add('is-filtering-in');
                }
                visibleCount++;
            }
        });

        if (resultCountEl) {
            resultCountEl.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'}`;
        }
        if (noProjectsEl) {
            noProjectsEl.classList.toggle('d-none', visibleCount > 0);
        }
    }

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => {
                p.classList.remove('active');
                p.setAttribute('aria-pressed', 'false');
            });
            pill.classList.add('active');
            pill.setAttribute('aria-pressed', 'true');
            activeFilter = pill.getAttribute('data-filter') || 'all';
            applyProjectFilters(true);
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => applyProjectFilters(true));
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && searchInput.value) {
                searchInput.value = '';
                applyProjectFilters(true);
            }
        });
    }

    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', () => {
            activeFilter = 'all';
            if (searchInput) searchInput.value = '';
            filterPills.forEach(p => {
                const isAll = p.getAttribute('data-filter') === 'all';
                p.classList.toggle('active', isAll);
                p.setAttribute('aria-pressed', String(isAll));
            });
            applyProjectFilters(true);
        });
    }

    // MengTo/Skills-inspired 3D perspective tilt on .world-card (hover devices only)
    if (!prefersReducedMotion && matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.world-card').forEach(card => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.setProperty('--tilt-x', `${(-ny * 6).toFixed(2)}deg`);
                card.style.setProperty('--tilt-y', `${(nx * 6).toFixed(2)}deg`);
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
            });
        });
    }

    // Active-section navbar scrollspy
    const navLinks = Array.from(document.querySelectorAll('#navbarNav .nav-link[href^="#"]'));
    if (navLinks.length > 0) {
        const sectionMap = [
            { id: 'home', href: '#home' },
            { id: 'physics-lab', href: '#home' },
            { id: 'projects', href: '#projects' },
            { id: 'about', href: '#about' },
            { id: 'expertise', href: '#expertise' },
            { id: 'practice', href: '#expertise' },
            { id: 'experience', href: '#experience' },
            { id: 'education', href: '#experience' },
            { id: 'info', href: '#experience' },
            { id: 'contact', href: '#contact' },
        ];
        let spyFrame = null;
        const updateActiveNav = () => {
            spyFrame = null;
            const navH = document.querySelector('nav.navbar')?.getBoundingClientRect().height || 72;
            const marker = window.scrollY + navH + 80;
            let activeHref = '#home';
            for (const entry of sectionMap) {
                const sec = document.getElementById(entry.id);
                if (sec && sec.offsetTop <= marker) {
                    activeHref = entry.href;
                }
            }
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                activeHref = '#contact';
            }
            navLinks.forEach(link => {
                const isMatch = link.getAttribute('href') === activeHref;
                link.classList.toggle('active', isMatch);
                if (isMatch) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        };
        const queueSpy = () => {
            if (!spyFrame) {
                spyFrame = window.requestAnimationFrame(updateActiveNav);
            }
        };
        updateActiveNav();
        window.addEventListener('scroll', queueSpy, { passive: true });
        window.addEventListener('resize', queueSpy, { passive: true });
    }

    // Full-viewport interactive game-engine particle field (pauses off-tab / reduced motion)
    function initBackgroundGameCanvas() {
        const bgCanvas = document.getElementById('bgGameCanvas');
        if (!bgCanvas || prefersReducedMotion) return;
        let ctx;
        try {
            ctx = bgCanvas.getContext('2d');
        } catch (err) {
            return;
        }
        if (!ctx) return;

        let width = 0;
        let height = 0;
        const palette = ['52, 211, 153', '34, 211, 238', '251, 191, 36'];
        const nodes = [];
        const bursts = [];
        const pointer = { x: -9999, y: -9999, active: false };
        let rafId = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            bgCanvas.width = Math.round(width * dpr);
            bgCanvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const targetCount = width < 768 ? 24 : 44;
            while (nodes.length < targetCount) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.42,
                    vy: (Math.random() - 0.5) * 0.42,
                    r: 1.3 + Math.random() * 1.9,
                    color: palette[Math.floor(Math.random() * palette.length)],
                    alpha: 0.35 + Math.random() * 0.4
                });
            }
            if (nodes.length > targetCount) nodes.length = targetCount;
        };

        spawnCanvasBurst = (cx, cy, count = 10) => {
            for (let i = 0; i < count; i++) {
                const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
                const spd = 1.4 + Math.random() * 3.1;
                bursts.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    life: 1,
                    r: 1.8 + Math.random() * 2,
                    color: palette[i % palette.length]
                });
            }
            if (bursts.length > 90) bursts.splice(0, bursts.length - 90);
        };

        const tick = () => {
            rafId = 0;
            if (document.hidden) return;
            ctx.clearRect(0, 0, width, height);

            const scrollShift = (window.scrollY * 0.08) % 64;
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.032)';
            ctx.lineWidth = 1;
            for (let gx = 0; gx < width; gx += 64) {
                ctx.beginPath();
                ctx.moveTo(gx, 0);
                ctx.lineTo(gx, height);
                ctx.stroke();
            }
            for (let gy = -scrollShift; gy < height; gy += 64) {
                ctx.beginPath();
                ctx.moveTo(0, gy);
                ctx.lineTo(width, gy);
                ctx.stroke();
            }

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                if (pointer.active) {
                    const dx = pointer.x - n.x;
                    const dy = pointer.y - n.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 8 && dist < 170) {
                        n.x += dx * 0.004;
                        n.y += dy * 0.004;
                        ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 170) * 0.22})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.stroke();
                    }
                }
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < -10) n.x = width + 10;
                if (n.x > width + 10) n.x = -10;
                if (n.y < -10) n.y = height + 10;
                if (n.y > height + 10) n.y = -10;

                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const d = Math.hypot(n.x - m.x, n.y - m.y);
                    if (d < 130) {
                        ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - d / 130) * 0.14})`;
                        ctx.lineWidth = 0.85;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.stroke();
                    }
                }

                ctx.fillStyle = `rgba(${n.color}, ${n.alpha})`;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
            }

            for (let k = bursts.length - 1; k >= 0; k--) {
                const b = bursts[k];
                b.x += b.vx;
                b.y += b.vy;
                b.vy += 0.06;
                b.life -= 0.028;
                if (b.life <= 0) {
                    bursts.splice(k, 1);
                    continue;
                }
                ctx.fillStyle = `rgba(${b.color}, ${b.life})`;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
                ctx.fill();
            }

            rafId = window.requestAnimationFrame(tick);
        };

        resize();
        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('pointermove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.active = true;
        }, { passive: true });
        window.addEventListener('pointerleave', () => {
            pointer.active = false;
        }, { passive: true });
        window.addEventListener('pointerdown', (e) => {
            spawnCanvasBurst(e.clientX, e.clientY, 10);
        }, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !rafId) {
                rafId = window.requestAnimationFrame(tick);
            }
        });
        rafId = window.requestAnimationFrame(tick);
    }
    initBackgroundGameCanvas();
});

