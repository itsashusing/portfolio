// Mobile navigation toggle
(() => {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('siteNav');
    if (!toggle || !nav) return;
    const setOpen = (open) => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        toggle.innerHTML = open ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
})();

AOS.init({ duration: 1000, once: true, disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches });

// Matter.js setup
const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Body } = Matter;
const canvas = document.getElementById("skillsCanvas");
const heroSection = document.querySelector('.hero');

const shouldReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;

// On mobile/reduced motion devices, skip physics to keep scroll buttery-smooth.
if (shouldReduceMotion || isSmallScreen) {
    canvas.style.display = 'none';
} else {

const syncCanvasSize = () => {
    canvas.width = document.documentElement.clientWidth;
    canvas.height = heroSection.offsetHeight;
};

    syncCanvasSize();

    const engine = Engine.create();
    engine.world.gravity.y = 0.45;
    const render = Render.create({
        canvas: canvas,
        engine: engine,
        options: {
            width: canvas.width,
            height: canvas.height,
            wireframes: false,
            background: 'transparent'
        }
    });

    let w = canvas.width;
    let h = canvas.height;

// Walls
    const createWalls = () => [
        Bodies.rectangle(w / 2, h + 25, w, 50, { isStatic: true }),
        Bodies.rectangle(w / 2, -25, w, 50, { isStatic: true }),
        Bodies.rectangle(-25, h / 2, 50, h, { isStatic: true }),
        Bodies.rectangle(w + 25, h / 2, 50, h, { isStatic: true })
    ];
    let walls = createWalls();
    Composite.add(engine.world, walls);

// Skills + empty boxes
    const skills = ["Laravel", "PHP", "APIs", "MySQL", "Stripe", "Twilio", "Queues", "Jobs", "Events", "RBAC", "AJAX"];
    const boxes = [];

    skills.forEach(skill => {
        const box = Bodies.rectangle(
            Math.random() * w,
            Math.random() * h,
            70, 70,
            {
                render: {
                    fillStyle: 'rgba(90,214,255,0.4)',
                    strokeStyle: '#1ec8a5',
                    lineWidth: 1
                },
                chamfer: { radius: 12 },
                label: skill
            }
        );
        boxes.push(box);
    });

    for (let i = 0; i < 5; i++) {
        const emptyBox = Bodies.rectangle(
            Math.random() * w,
            Math.random() * h,
            70, 70,
            {
                render: {
                    fillStyle: 'rgba(255,255,255,0.03)',
                    strokeStyle: 'rgba(255,255,255,0.18)',
                    lineWidth: 1
                },
                chamfer: { radius: 12 },
                label: ""
            }
        );
        boxes.push(emptyBox);
    }

    Composite.add(engine.world, boxes);

// Initial bounce
    setTimeout(() => {
        boxes.forEach(box => {
            Body.setVelocity(box, { x: (Math.random() - 0.5) * 10, y: (Math.random() - 0.5) * 10 });
        });
    }, 500);

// Mouse control
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: { stiffness: 0.2, render: { visible: false } }
    });
    Composite.add(engine.world, mouseConstraint);
    render.mouse = mouse;

    // Let wheel scroll pass through even when hovering over canvas.
    mouseConstraint.mouse.element.removeEventListener("wheel", mouseConstraint.mouse.mousewheel);
    mouseConstraint.mouse.element.removeEventListener("mousewheel", mouseConstraint.mouse.mousewheel);
    mouseConstraint.mouse.element.removeEventListener("DOMMouseScroll", mouseConstraint.mouse.mousewheel);

// Draw labels on boxes
    Matter.Events.on(render, 'afterRender', function () {
        const ctx = render.context;
        ctx.font = 'bold 13px Space Grotesk';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        Composite.allBodies(engine.world).forEach(body => {
            if (skills.includes(body.label)) {
                ctx.fillText(body.label, body.position.x, body.position.y);
            }
        });
    });

    window.addEventListener('resize', () => {
        syncCanvasSize();
        w = canvas.width;
        h = canvas.height;
        render.bounds.max.x = w;
        render.bounds.max.y = h;
        render.options.width = w;
        render.options.height = h;

        Composite.remove(engine.world, walls);
        walls = createWalls();
        Composite.add(engine.world, walls);
    });

    Render.run(render);
    Runner.run(Runner.create(), engine);
}
