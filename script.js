window.addEventListener('load', () => {
    generarParticulas();
    // CRÍTICO: Esperar a que las fuentes (Playfair y Lora) carguen completamente
    // para que el cálculo matemático de los saltos de página sea 100% exacto.
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(construirLibro);
    } else {
        setTimeout(construirLibro, 500);
    }
});

// CRÍTICO: Recalcular TODO el libro automáticamente si cambia el tamaño de la pantalla
// Esto permite probar en "Inspeccionar Elemento" y cambiar a celular sin tener que refrescar.
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const book = document.getElementById('book');
        book.innerHTML = ''; 
        book.className = 'book state-closed-front'; // Reiniciar estado
        construirLibro(); // Volver a calcular matemáticamente para el nuevo tamaño
    }, 400); // 400ms debounce para evitar lag
});

function generarParticulas() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        const size = Math.random() * 5 + 2;
        p.style.width = `${size}px`; p.style.height = `${size}px`;
        p.style.left = `${Math.random() * 100}%`; p.style.top = `${Math.random() * 100}%`;
        p.style.animationDelay = `${Math.random() * 5}s`; p.style.animationDuration = `${Math.random() * 3 + 3}s`;
        p.style.background = Math.random() > 0.5 ? 'rgba(224, 195, 252, 0.6)' : 'rgba(255, 255, 255, 0.4)';
        p.style.boxShadow = `0 0 ${size * 2}px ${p.style.background}`;
        container.appendChild(p);
    }
}

function construirLibro() {
    const book = document.getElementById('book');
    // Usar textContent para no perder los saltos de línea del div oculto
    const sourceText = document.getElementById('source-text').textContent;
    
    // 1. Dividir texto en párrafos usando los saltos de línea dobles
    const paragraphs = sourceText.split(/\n\s*\n/).filter(p => p.trim() !== '');

    // 2. Contenedor invisible con las dimensiones exactas de la caja de texto
    const measureBox = document.createElement('div');
    measureBox.className = 'content letter-content';
    measureBox.style.position = 'absolute';
    measureBox.style.visibility = 'hidden';
    measureBox.style.width = '100%'; 
    measureBox.style.height = '100%';
    book.appendChild(measureBox);

    const pageContents = [];
    let isFirstParagraph = true;
    
    for (const text of paragraphs) {
        const words = text.trim().split(/\s+/);
        let currentP = document.createElement('p');
        
        // El primer párrafo de toda la carta lleva la letra capital
        if (isFirstParagraph) {
            currentP.className = 'first-paragraph';
            isFirstParagraph = false;
        }
        
        measureBox.appendChild(currentP);

        for (const word of words) {
            const oldText = currentP.textContent;
            currentP.textContent = oldText ? oldText + ' ' + word : word;
            
            // Medición ABSOLUTA de píxeles: evita cualquier fallo de cálculo del navegador
            const boxRect = measureBox.getBoundingClientRect();
            const style = window.getComputedStyle(measureBox);
            const paddingBottom = parseFloat(style.paddingBottom);
            
            // Límite máximo: Borde inferior de la caja menos el padding, menos 5px de seguridad
            const maxBottom = boxRect.bottom - paddingBottom - 5;
            
            const pRect = currentP.getBoundingClientRect();
            
            if (pRect.bottom > maxBottom) {
                currentP.textContent = oldText; 
                pageContents.push(measureBox.innerHTML); 
                
                measureBox.innerHTML = ''; 
                currentP = document.createElement('p');
                currentP.className = 'continued'; // Párrafo cortado: sin sangría
                currentP.textContent = word;
                measureBox.appendChild(currentP);
            }
        }
    }
    if (measureBox.innerHTML.trim() !== '') {
        pageContents.push(measureBox.innerHTML);
    }
    book.removeChild(measureBox);

    // 3. Crear Jerarquía de Hojas (Leaves) Front/Back
    const leavesData = [];
    const isMobile = window.innerWidth <= 768; // Detector de celular

    // Hoja 0: Portada
    leavesData.push({
        front: `<div class="front cover-page">
                    <div class="cover-design">
                        <h1 class="cover-title">Para Maia</h1>
                        <div class="decoration">✧ ✦ ✧</div>
                        <p class="instruction">Toca la derecha para avanzar &rarr;</p>
                        <p class="instruction" style="font-size: 0.8em; opacity: 0.7; margin-top: 5px;">&larr; Toca la izquierda para retroceder</p>
                    </div>
                </div>`,
        back: `<div class="back paper-page"></div>` // Interior de portada en blanco
    });

    // Texto de instrucción para inyectar en las hojas
    const navInstruction = `<div class="page-footer-nav">&larr; Retroceder &nbsp;&nbsp;&nbsp; &starf; &nbsp;&nbsp;&nbsp; Avanzar &rarr;</div>`;

    // Hojas de Texto
    if (isMobile) {
        // MODO MÓVIL (EPUB de 1 cara): El texto va solo al frente. Al voltear se va de la pantalla.
        for (let i = 0; i < pageContents.length; i++) {
            leavesData.push({
                front: `<div class="front paper-page"><div class="content letter-content">${pageContents[i]}</div>${navInstruction}</div>`,
                back: `<div class="back paper-page"></div>` // Reverso en blanco
            });
        }
    } else {
        // MODO PC (Libro 2 caras): El texto va al frente y al reverso.
        let i = 0;
        while(i < pageContents.length) {
            let frontContent = pageContents[i];
            let backContent = pageContents[i+1] || ''; 
            
            leavesData.push({
                front: `<div class="front paper-page"><div class="content letter-content">${frontContent}</div>${navInstruction}</div>`,
                back: `<div class="back paper-page"><div class="content letter-content">${backContent}</div>${navInstruction}</div>`
            });
            i += 2;
        }
    }

    // Hoja Final: La pregunta en el frente, Contraportada en el reverso
    leavesData.push({
        front: `<div class="front paper-page">
                    <div class="content flex-center">
                        <h2 class="question">¿Quieres ser mi novia?</h2>
                        <!-- Ornamento victoriano elegante en lugar del emoji -->
                        <div class="victorian-ornament">
                            <svg width="80" height="40" viewBox="0 0 100 50" fill="currentColor">
                                <path d="M50 45 C 20 45, 5 25, 20 10 C 30 0, 45 10, 50 20 C 55 10, 70 0, 80 10 C 95 25, 80 45, 50 45 Z" fill="none" stroke="currentColor" stroke-width="2"/>
                                <path d="M50 20 Q 50 35 35 35" fill="none" stroke="currentColor" stroke-width="1.5"/>
                                <path d="M50 20 Q 50 35 65 35" fill="none" stroke="currentColor" stroke-width="1.5"/>
                                <circle cx="50" cy="20" r="3" fill="currentColor"/>
                            </svg>
                        </div>
                        <p class="epub-message">Espero que este sea el primer capítulo de nuestra propia novela.</p>
                        <a href="Propuesta_Maia.epub" download class="epub-download-btn">Propuesta</a>
                    </div>
                </div>`,
        back: `<div class="back back-cover">
                    <div class="cover-design">
                        <div class="decoration" style="font-size: min(4vw, 5vh);">✧</div>
                    </div>
                </div>`
    });

    // 4. Inyectar hojas al DOM y manejar Estados Físicos
    let currentZIndex = 100;
    const leaves = [];
    let activeLeafIndex = 0; // Lleva la cuenta de qué hoja está activa (no volteada)

    leavesData.forEach((leafData, index) => {
        const leafElement = document.createElement('div');
        leafElement.className = 'page';
        
        const baseZ = leavesData.length - index;
        leafElement.dataset.baseZ = baseZ;
        leafElement.style.zIndex = baseZ;
        
        leafElement.innerHTML = leafData.front + leafData.back;
        book.appendChild(leafElement);
        leaves.push(leafElement);
    });

    // Funciones universales para pasar páginas
    function goNext() {
        if (activeLeafIndex < leaves.length) {
            const leaf = leaves[activeLeafIndex];
            leaf.classList.add('flipped');
            leaf.style.zIndex = currentZIndex++;
            
            if (activeLeafIndex === 0) book.classList.replace('state-closed-front', 'state-open');
            if (activeLeafIndex === leaves.length - 1) book.classList.replace('state-open', 'state-closed-back');
            
            activeLeafIndex++;
        }
    }

    function goPrev() {
        if (activeLeafIndex > 0) {
            activeLeafIndex--;
            const leaf = leaves[activeLeafIndex];
            leaf.classList.remove('flipped');
            leaf.style.zIndex = leaf.dataset.baseZ;
            
            if (activeLeafIndex === 0) book.classList.replace('state-open', 'state-closed-front');
            if (activeLeafIndex === leaves.length - 1) book.classList.replace('state-closed-back', 'state-open');
        }
    }

    // Escuchar clics en toda la pantalla inteligente
    document.querySelector('.scene').addEventListener('click', (e) => {
        // Si el usuario hizo clic en el botón de descarga, no pasamos de página
        if (e.target.closest('.epub-download-btn')) {
            return;
        }
        
        // Si hizo clic en la mitad derecha de la pantalla, avanza. Izquierda, retrocede.
        if (e.clientX > window.innerWidth / 2) {
            goNext();
        } else {
            goPrev();
        }
    });
}







