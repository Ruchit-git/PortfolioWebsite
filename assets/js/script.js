document.addEventListener('DOMContentLoaded', function() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    // Mobile navbar: close on link click or Escape key
    const navbarCollapseEl = document.getElementById('navbarNav');
    if (navbarCollapseEl && typeof bootstrap !== 'undefined') {
        const closeMobileNav = () => {
            if (navbarCollapseEl.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(navbarCollapseEl).hide();
            }
        };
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
                // Bootstrap hides the panel asynchronously; wait for the
                // collapse transition before restoring focus to its toggle.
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
                target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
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
            description: "A 3D fishing game with connected systems for fish behavior, boat travel, and a fish-preparation mini-game. Client gameplay and systems work documented in the project archive. The public page keeps client identity and private repository details out of the portfolio.",
            images: ["assets/images/buzz-bomb-jiggling-cover.svg"],
            imageAlt: "Illustrated fishing scene representing client gameplay systems (illustration, not product screenshot)",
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
            description: "A small physics prototype exploring deformable snow terrain and ball interactions. Prototype work documented in the project archive. The available record is limited, so this page stays focused on the stated experiment.",
            images: ["assets/images/snowball-demo-cover.svg"],
            imageAlt: "Illustrated snow terrain and rolling ball for an archived physics prototype (illustration, not product screenshot)",
            tags: ["Prototype", "Unity", "Physics"]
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

        // Build tags HTML
        let tagsHTML = '<div class="project-tags mb-3">';
        if (project.tags) {
            project.tags.forEach(tag => {
                tagsHTML += `<span class="project-tag">${tag}</span>`;
            });
        }
        tagsHTML += '</div>';
        projectDescription.innerHTML = project.description + tagsHTML;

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
        if (thumbStrip) thumbStrip.replaceChildren();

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

    projectModal.addEventListener('show.bs.modal', function (event) {
        lastFocusedElement = document.activeElement;

        const button = event.relatedTarget;
        const projectContainer = button && button.closest('[data-project]');
        if (!projectContainer) return;

        const projectId = projectContainer.dataset.project;
        const project = projects[projectId];

        if (project) {
            populateProjectModal(project, projectModal);
            if (slideCounterEl) {
                slideCounterEl.textContent = project.images.length > 0 ? `1 / ${project.images.length}` : '0 / 0';
            }
        }
    });

    // Register a single focus-trap + ArrowLeft/ArrowRight handler for the modal
    const projectCarouselEl = document.getElementById('projectCarousel');
    const slideCounterEl = document.getElementById('modalSlideCounter');

    if (projectCarouselEl) {
        projectCarouselEl.addEventListener('slid.bs.carousel', function (e) {
            const total = projectCarouselEl.querySelectorAll('.carousel-item').length;
            if (slideCounterEl && total > 0) {
                slideCounterEl.textContent = `${e.to + 1} / ${total}`;
            }
            document.querySelectorAll('#modalThumbnailStrip .gallery-thumb-btn').forEach((btn, idx) => {
                btn.classList.toggle('active', idx === e.to);
            });
        });
    }

    projectModal.addEventListener('keydown', function (e) {
        if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && projectCarouselEl && typeof bootstrap !== 'undefined') {
            const carousel = bootstrap.Carousel.getOrCreateInstance(projectCarouselEl);
            if (e.key === 'ArrowLeft') carousel.prev();
            if (e.key === 'ArrowRight') carousel.next();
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

        const firstFocusable = projectModal.querySelector('.btn-close, button, [href]');
        if (firstFocusable) firstFocusable.focus();
    });

    projectModal.addEventListener('hidden.bs.modal', function () {
        // Return focus to the element that was focused before the modal opened
        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }
    });

    // Purposeful section reveals; content stays visible when motion is disabled or unsupported.
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            '.skill-card, .project-card, .featured-project, .timeline-item, #about .card, #info .card, #contact .card'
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

        revealTargets.forEach(el => observer.observe(el));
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
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    // Cursor spotlight tracking for surface cards (pointer/hover devices only)
    if (matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.service-card, .skill-card, .project-card, .card.bg-secondary').forEach(card => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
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

    function applyProjectFilters() {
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
            if (isVisible) visibleCount++;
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
            applyProjectFilters();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyProjectFilters);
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
            applyProjectFilters();
        });
    }
});

