document.addEventListener('DOMContentLoaded', () => {
    
    // --- Custom Cursor ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Add a slight delay for the outline for a smooth effect
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    // Add hover effect to links and buttons
    const hoverables = document.querySelectorAll('a, button, .interest-pill, .research-card');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorOutline.style.backgroundColor = 'rgba(183, 110, 121, 0.1)';
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.backgroundColor = 'transparent';
        });
    });

    // --- Theme Toggle ---
    const themeBtn = document.getElementById('theme-toggle');
    const themeIcon = themeBtn.querySelector('i');
    
    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'light');
            themeIcon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('theme', 'dark');
        }
        initParticles(); // Reinitialize particles with new theme colors
    });

    // --- Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = hamburger.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.replace('fa-bars', 'fa-times');
        } else {
            icon.classList.replace('fa-times', 'fa-bars');
        }
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.querySelector('i').classList.replace('fa-times', 'fa-bars');
        });
    });

    // --- Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // --- Molecular Particle Background ---
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray;
    
    // Set canvas to full window
    function setCanvasSize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    // Get current theme color for particles
    function getParticleColor() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        // Using the accent gold color with some transparency
        return isDark ? 'rgba(212, 175, 55, 0.4)' : 'rgba(183, 110, 121, 0.4)';
    }

    const researchIcons = ['\uf0c3', '\uf5d2', '\uf471', '\uf610', '\uf492', '\uf4d8']; // FontAwesome unicodes

    // Particle Object
    class Particle {
        constructor(x, y, directionX, directionY, size, color, icon) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
            this.icon = icon;
        }

        draw() {
            ctx.font = `900 ${this.size * 4}px "Font Awesome 6 Free"`;
            ctx.fillStyle = this.color;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(this.icon, this.x, this.y);
        }

        update() {
            // Bounce off edges
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;

            this.draw();
        }
    }

    // Create particle array
    function initParticles() {
        setCanvasSize();
        particlesArray = [];
        const color = getParticleColor();
        
        // Number of particles depends on screen size (less particles since they are larger)
        let numberOfParticles = (canvas.height * canvas.width) / 25000;
        // Limit max particles for performance
        if(numberOfParticles > 50) numberOfParticles = 50;

        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 4) + 3; // slightly larger size for text
            let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
            let directionX = (Math.random() * 1.5) - 0.75;
            let directionY = (Math.random() * 1.5) - 0.75;
            let icon = researchIcons[Math.floor(Math.random() * researchIcons.length)];

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color, icon));
        }
    }

    // Connect close particles with lines (molecular bonds)
    function connect() {
        let opacityValue = 1;
        const color = getParticleColor();
        // Extract rgb values to manipulate opacity for lines
        const rgbMatch = color.match(/\d+, \d+, \d+/);
        const rgb = rgbMatch ? rgbMatch[0] : (document.documentElement.getAttribute('data-theme') === 'dark' ? '212, 175, 55' : '183, 110, 121');

        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                    + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                
                // If particles are close enough, draw a line
                if (distance < (canvas.width / 10) * (canvas.height / 10)) {
                    opacityValue = 0.5 - (distance / 40000);
                    if (opacityValue > 0) {
                        ctx.strokeStyle = `rgba(${rgb}, ${opacityValue})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        }
    }

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, innerWidth, innerHeight);

        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connect();
    }

    // Handle resize
    window.addEventListener('resize', () => {
        initParticles();
    });

    // Start background animation
    // Start background animation only when fonts are loaded
    document.fonts.ready.then(() => {
        initParticles();
        animate();
    });

    // --- Research Interests Modal Logic ---
    const interestData = {
        'materials_chemistry': {
            title: 'Materials Chemistry',
            image: 'images/materials_chemistry.png',
            description: 'My research in materials chemistry focuses on the design, synthesis, and characterization of novel compounds and materials with advanced properties for applications in energy and sensing.'
        },
        'biosensing': {
            title: 'Electrochemical Biosensing',
            image: 'images/biosensing.png',
            description: 'Developing highly sensitive and selective electrochemical sensors for the detection of critical biomolecules and hormones, leveraging nanomaterials to enhance signal transduction.'
        },
        'mofs': {
            title: 'Metal Organic Frameworks (MOFs)',
            image: 'images/mofs.png',
            description: 'Synthesizing porous MOFs with high surface areas and tunable pore sizes for applications ranging from rare earth metal extraction to targeted drug delivery.'
        },
        'nanotech': {
            title: 'Nanotechnology',
            image: 'images/nanotech.png',
            description: 'Utilizing nanoscale materials to push the boundaries of current technologies, particularly focusing on how quantum effects at the nanoscale can improve catalytic efficiency.'
        },
        'hydrogen': {
            title: 'Hydrogen Evolution Reaction',
            image: 'images/hydrogen.png',
            description: 'Investigating highly efficient, non-precious metal electrocatalysts for the hydrogen evolution reaction (HER) to advance sustainable hydrogen production.'
        },
        'sustainable': {
            title: 'Sustainable Energy',
            image: 'images/sustainable.png',
            description: 'Bridging the gap between chemistry and green energy by developing materials that enable efficient energy conversion, storage, and utilization.'
        },
        'electrocatalysis': {
            title: 'Electrocatalysis',
            image: 'images/electrocatalysis.png',
            description: 'Studying the mechanisms of electrochemical reactions at the electrode interface to design superior catalysts for energy applications and environmental remediation.'
        },
        'rare_earth': {
            title: 'Rare Earth Metal Recovery',
            image: 'images/rare_earth.png',
            description: 'Designing advanced adsorbent materials, including functionalized MOFs, to selectively recover critical rare earth elements from electronic waste and industrial runoff.'
        }
    };

    const interestPills = document.querySelectorAll('.interest-pill');
    const modal = document.getElementById('interest-modal');
    const modalClose = document.querySelector('.modal-close');
    const modalImage = document.getElementById('modal-image');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-description');

    interestPills.forEach(pill => {
        // Change cursor to pointer
        pill.style.cursor = 'pointer';
        
        pill.addEventListener('click', () => {
            const interestKey = pill.getAttribute('data-interest');
            if (interestData[interestKey]) {
                modalImage.src = interestData[interestKey].image;
                modalTitle.textContent = interestData[interestKey].title;
                modalDesc.textContent = interestData[interestKey].description;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden'; // prevent scrolling
            }
        });
    });

    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto'; // restore scrolling
    };

    modalClose.addEventListener('click', closeModal);

    // Close on click outside modal content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // --- Research Experience Modal Logic ---
    const projectData = {
        'biosensing': {
            title: 'Electrochemical Biosensing',
            image: 'images/biosensing.png',
            description: 'In this project, I worked on the fabrication of novel modified electrodes for the selective detection of biologically significant molecules and hormones. By employing advanced nanomaterial composites, we significantly enhanced the electrocatalytic activity and sensitivity. Key techniques utilized included Differential Pulse Voltammetry (DPV), Cyclic Voltammetry (CV), and Electrochemical Impedance Spectroscopy (EIS). Structural and morphological characterizations were conducted using SEM, XRD, FTIR, and UV-Vis spectroscopy to correlate material properties with sensing performance.'
        },
        'mofs': {
            title: 'MOF-Based Rare Earth Extraction',
            image: 'images/mofs.png',
            description: 'This research centered on synthesizing highly porous Metal-Organic Frameworks (MOFs) specifically designed for the efficient recovery and separation of rare earth metals from aqueous solutions. We optimized the synthesis parameters to maximize the adsorption capacity and selectivity. The project involved rigorous adsorption studies, kinetic modeling, and extensive structural characterization to understand the host-guest interactions at a molecular level.'
        },
        'hydrogen': {
            title: 'Nanomaterial-Based HER',
            image: 'images/hydrogen.png',
            description: 'Focused on sustainable energy generation, this project involved developing low-cost, highly efficient nanomaterial-based electrocatalysts for the Hydrogen Evolution Reaction (HER). We investigated the correlation between the nanostructure morphology and its water-splitting efficiency. The ultimate goal was to lower the overpotential required for HER, providing a greener alternative for hydrogen fuel production through advanced electrochemical characterization.'
        }
    };

    const researchCards = document.querySelectorAll('.research-card');

    researchCards.forEach(card => {
        card.addEventListener('click', () => {
            const projectKey = card.getAttribute('data-project');
            if (projectData[projectKey]) {
                modalImage.src = projectData[projectKey].image;
                modalTitle.textContent = projectData[projectKey].title;
                modalDesc.textContent = projectData[projectKey].description;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // --- Contact Form Submission Logic ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            // Using FormSubmit.co to send emails directly from the frontend
            fetch("https://formsubmit.co/ajax/elenmaryshaju@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message,
                    _subject: "New Contact Form Submission from " + name
                })
            })
            .then(response => response.json())
            .then(data => {
                alert('It was great to contact you! Your message has been sent successfully to Elen.');
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            })
            .catch(error => {
                alert('Oops! Something went wrong. Please try again or use the email link directly.');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
        });
    }

});
