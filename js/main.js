document.addEventListener('DOMContentLoaded', function() {
    // 모바일 메뉴 토글
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const menuIcon = mobileMenuBtn?.querySelector('i');
    
    if (mobileMenuBtn && menuIcon) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            menuIcon.classList.toggle('fa-times');
            menuIcon.classList.toggle('fa-bars');
        });
    }
    
    // 스크롤 시 헤더 스타일 변경
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    function handleScroll() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            header.classList.remove('scroll-up');
            header.classList.remove('scrolled');
            return;
        }
        
        if (currentScroll > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        if (currentScroll > lastScroll && !header.classList.contains('scroll-down')) {
            // 스크롤 다운
            header.classList.remove('scroll-up');
            header.classList.add('scroll-down');
        } else if (currentScroll < lastScroll && header.classList.contains('scroll-down')) {
            // 스크롤 업
            header.classList.remove('scroll-down');
            header.classList.add('scroll-up');
        }
        
        lastScroll = currentScroll;
    }
    
    window.addEventListener('scroll', handleScroll);
    
    // 부드러운 스크롤
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId === '') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                
                // 모바일 메뉴 닫기
                if (navLinks && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    if (menuIcon) {
                        menuIcon.classList.remove('fa-times');
                        menuIcon.classList.add('fa-bars');
                    }
                }
                
                // URL 업데이트 (히스토리 추가 안 함)
                history.replaceState(null, null, targetId);
            }
        });
    });
    
    // 슬라이더 기능
    const heroCarousel = document.querySelector('.hero-carousel');
    const heroTrack = document.querySelector('.hero-carousel-track');
    const heroLeftBtn = document.querySelector('.hero-nav-left');
    const heroRightBtn = document.querySelector('.hero-nav-right');
    const heroTextWrap = document.querySelector('.hero-carousel .slide-content');

    const heroSubtitleEl = heroTextWrap ? heroTextWrap.querySelector('.subtitle') : null;
    const heroTitleEl = heroTextWrap ? heroTextWrap.querySelector('h1') : null;
    const heroDescEl = heroTextWrap ? heroTextWrap.querySelector('p') : null;

    let heroIndex = 0;
    let heroInterval;
    let heroRealCount = 0;

    function setHeroTransform(index, withTransition = true) {
        if (!heroTrack || !heroCarousel) return;
        heroTrack.style.transition = withTransition ? 'transform 0.5s ease' : 'none';
        const step = heroCarousel.clientWidth;
        heroTrack.style.transform = `translateX(${-index * step}px)`;
    }

    function updateHeroText() {
        if (!heroTrack) return;
        if (!heroSubtitleEl || !heroTitleEl || !heroDescEl) return;

        const items = heroTrack.querySelectorAll('.hero-carousel-item');
        const current = items[heroIndex];
        if (!current) return;

        const subtitle = current.getAttribute('data-subtitle') || '';
        const title = current.getAttribute('data-title') || '';
        const desc = current.getAttribute('data-desc') || '';

        heroSubtitleEl.textContent = subtitle;
        heroTitleEl.innerHTML = title;
        heroDescEl.textContent = desc;

        if (heroTextWrap) {
            heroTextWrap.classList.remove('is-animating');
            // reflow to restart animation
            void heroTextWrap.offsetWidth;
            heroTextWrap.classList.add('is-animating');
        }
    }

    function initHeroInfiniteLoop() {
        if (!heroTrack) return;
        const items = Array.from(heroTrack.querySelectorAll('.hero-carousel-item'));
        heroRealCount = items.length;

        // 1장 이하일 경우 무한 루프 불필요
        if (heroRealCount <= 1) {
            heroIndex = 0;
            setHeroTransform(heroIndex, false);
            updateHeroText();
            return;
        }

        // 앞/뒤 클론 생성
        const firstClone = items[0].cloneNode(true);
        const lastClone = items[items.length - 1].cloneNode(true);
        firstClone.setAttribute('data-clone', 'true');
        lastClone.setAttribute('data-clone', 'true');

        heroTrack.insertBefore(lastClone, heroTrack.firstChild);
        heroTrack.appendChild(firstClone);

        // 첫 번째 실제 슬라이드로 위치
        heroIndex = 1;
        setHeroTransform(heroIndex, false);
        updateHeroText();
    }

    function moveHero(delta) {
        if (!heroTrack) return;
        heroIndex += delta;
        setHeroTransform(heroIndex, true);
        updateHeroText();
    }

    function startHeroAuto() {
        stopHeroAuto();
        heroInterval = setInterval(() => {
            moveHero(1);
        }, 3500);
    }

    function stopHeroAuto() {
        if (heroInterval) {
            clearInterval(heroInterval);
        }
    }

    function handleHeroTransitionEnd() {
        if (!heroTrack) return;
        if (heroRealCount <= 1) return;

        // heroIndex 기준:
        // 0: 마지막 클론(=마지막 실제)
        // 1..heroRealCount: 실제 슬라이드
        // heroRealCount+1: 첫 클론(=첫 실제)
        if (heroIndex === 0) {
            heroIndex = heroRealCount;
            setHeroTransform(heroIndex, false);
            updateHeroText();
        } else if (heroIndex === heroRealCount + 1) {
            heroIndex = 1;
            setHeroTransform(heroIndex, false);
            updateHeroText();
        }
    }

    function handleHeroResize() {
        // 리사이즈 시 현재 인덱스 위치를 transition 없이 재정렬
        setHeroTransform(heroIndex, false);
        updateHeroText();
    }

    if (heroCarousel && heroTrack) {
        initHeroInfiniteLoop();
        startHeroAuto();

        heroTrack.addEventListener('transitionend', handleHeroTransitionEnd);

        if (heroLeftBtn) {
            heroLeftBtn.addEventListener('click', () => {
                moveHero(-1);
                startHeroAuto();
            });
        }

        if (heroRightBtn) {
            heroRightBtn.addEventListener('click', () => {
                moveHero(1);
                startHeroAuto();
            });
        }

        heroCarousel.addEventListener('mouseenter', stopHeroAuto);
        heroCarousel.addEventListener('mouseleave', startHeroAuto);
        window.addEventListener('resize', handleHeroResize);
    }
    
    // 애니메이션 트리거
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.animate-on-scroll');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.classList.add('animate-fadeInUp');
            }
        });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // 초기 로드 시 애니메이션 트리거
    
    // 의료진 섹션 스크롤 버튼
    const doctorsScroll = document.querySelector('.doctors-scroll');
    const scrollLeftBtn = document.querySelector('.scroll-btn.left');
    const scrollRightBtn = document.querySelector('.scroll-btn.right');
    const doctorCard = document.querySelector('.doctor-card');
    
    if (doctorsScroll && scrollLeftBtn && scrollRightBtn && doctorCard) {
        const cardWidth = doctorCard.offsetWidth + 20; // 카드 너비 + gap
        
        // 오른쪽으로 스크롤
        scrollRightBtn.addEventListener('click', () => {
            doctorsScroll.scrollBy({
                left: cardWidth * 2, // 2개 카드씩 스크롤
                behavior: 'smooth'
            });
        });
        
        // 왼쪽으로 스크롤
        scrollLeftBtn.addEventListener('click', () => {
            doctorsScroll.scrollBy({
                left: -cardWidth * 2, // 2개 카드씩 스크롤
                behavior: 'smooth'
            });
        });
        
        // 스크롤 위치에 따라 버튼 표시/숨김
        const updateScrollButtons = () => {
            const maxScroll = doctorsScroll.scrollWidth - doctorsScroll.clientWidth;
            
            if (doctorsScroll.scrollLeft <= 10) {
                scrollLeftBtn.style.opacity = '0.5';
                scrollLeftBtn.style.cursor = 'not-allowed';
            } else {
                scrollLeftBtn.style.opacity = '1';
                scrollLeftBtn.style.cursor = 'pointer';
            }
            
            if (doctorsScroll.scrollLeft >= maxScroll - 10) {
                scrollRightBtn.style.opacity = '0.5';
                scrollRightBtn.style.cursor = 'not-allowed';
            } else {
                scrollRightBtn.style.opacity = '1';
                scrollRightBtn.style.cursor = 'pointer';
            }
        };
        
        // 초기 상태 설정
        updateScrollButtons();
        
        // 스크롤 이벤트 리스너 추가
        doctorsScroll.addEventListener('scroll', updateScrollButtons);
        
        // 창 크기 변경 시 스크롤 버튼 상태 업데이트
        window.addEventListener('resize', updateScrollButtons);
    }

    // 의료진 카드: 사진 위에 '주요 경력' 오버레이 표시 (기존 전체 화면 팝업은 사용하지 않음)
    const doctorCards = document.querySelectorAll('.doctor-card');
    if (doctorCards.length > 0) {
        doctorCards.forEach((card) => {
            const imageWrap = card.querySelector('.doctor-image');
            if (!imageWrap) return;

            // 기존 전체화면 팝업 DOM은 남겨두되 사용은 하지 않음
            const legacyPopup = card.querySelector('.doctor-popup');
            if (legacyPopup) {
                legacyPopup.style.display = 'none';
            }

            // 이미 오버레이가 있으면 중복 생성하지 않음
            if (imageWrap.querySelector('.doctor-career-overlay')) return;

            // doctor-popup 안에서 '주요 경력' 섹션만 추출
            let careerItems = [];
            if (legacyPopup) {
                const popupContent = legacyPopup.querySelector('.popup-content');
                if (popupContent) {
                    const headings = Array.from(popupContent.querySelectorAll('h3'));
                    const careerHeading = headings.find((h) => (h.textContent || '').trim() === '주요 경력');
                    if (careerHeading) {
                        const careerList = careerHeading.nextElementSibling;
                        if (careerList && careerList.tagName === 'UL') {
                            careerItems = Array.from(careerList.querySelectorAll('li'))
                                .map((li) => (li.textContent || '').trim())
                                .filter(Boolean);
                        }
                    }
                }
            }

            // 경력 항목이 없으면 오버레이를 만들지 않음
            if (careerItems.length === 0) return;

            const overlay = document.createElement('div');
            overlay.className = 'doctor-career-overlay';

            const title = document.createElement('h4');
            title.textContent = '주요 경력';

            const list = document.createElement('ul');
            careerItems.slice(0, 6).forEach((text) => {
                const li = document.createElement('li');
                li.textContent = text;
                list.appendChild(li);
            });

            overlay.appendChild(title);
            overlay.appendChild(list);
            imageWrap.appendChild(overlay);
        });
    }
    
    // 예약 폼 제출 처리
    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 폼 데이터 수집
            const formData = new FormData(this);
            const formProps = Object.fromEntries(formData);
            
            // 여기서는 콘솔에만 출력하지만, 실제로는 서버로 전송하는 코드로 대체해야 합니다
            console.log('예약 정보:', formProps);
            
            // 로딩 표시 (선택사항)
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = '처리 중...';
            
            // 시뮬레이션된 서버 응답 (실제로는 fetch 또는 axios를 사용하여 서버에 요청)
            setTimeout(() => {
                // 성공 메시지 표시
                alert('예약이 성공적으로 접수되었습니다.\n빠른 시일 내로 연락드리겠습니다.');
                
                // 폼 초기화
                this.reset();
                
                // 버튼 상태 복원
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                
                // 예약 완료 후 스크롤 맨 위로 (선택사항)
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }, 1500);
        });
    }
    
    // 리사이즈 이벤트 핸들러
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            // 화면 크기 변경 시 필요한 작업 수행
            animateOnScroll();
        }, 250);
    });
});

// 로딩 애니메이션 (선택사항)
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
    
    // 로딩 후 추가 애니메이션 트리거
    setTimeout(() => {
        const heroContent = document.querySelector('.slide-content');
        if (heroContent) {
            heroContent.classList.add('animate-fadeInUp');
        }
    }, 500);
});
