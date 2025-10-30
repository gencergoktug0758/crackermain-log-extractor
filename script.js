// Ezwin Log Extractor - Web Version
class EzwinLogExtractor {
    constructor() {
        this.fileContent = '';
        this.fileName = '';
        this.isProcessing = false; // İşlem durumu kontrolü
        this.barChart = null;
        this.pieChart = null;
        this.currentResults = {}; // Sonuçları sakla
        this.services = {
            "Microsoft": { domain: "microsoft.com", icon: "fab fa-microsoft" },
            "Netflix": { domain: "netflix.com", icon: "fas fa-film" }, 
            "Google": { domain: "gmail.com", icon: "fab fa-google" },
            "Facebook": { domain: "facebook.com", icon: "fab fa-facebook" },
            "Instagram": { domain: "instagram.com", icon: "fab fa-instagram" },
            "Twitter": { domain: "twitter.com", icon: "fab fa-twitter" },
            "Discord": { domain: "discord.com", icon: "fab fa-discord" },
            "Steam": { domain: "steam.com", icon: "fab fa-steam" },
            "Spotify": { domain: "spotify.com", icon: "fab fa-spotify" },
            "Amazon": { domain: "amazon.com", icon: "fab fa-amazon" },
            "PayPal": { domain: "paypal.com", icon: "fab fa-paypal" },
            "GitHub": { domain: "github.com", icon: "fab fa-github" },
            "LinkedIn": { domain: "linkedin.com", icon: "fab fa-linkedin" },
            "YouTube": { domain: "youtube.com", icon: "fab fa-youtube" },
            "TikTok": { domain: "tiktok.com", icon: "fab fa-tiktok" }
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateServices();
    }

    setupEventListeners() {
        // File input change
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Drag and drop
        const uploadArea = document.getElementById('fileUploadArea');
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type === 'text/plain') {
                this.handleFileSelect(file);
            } else {
                this.showNotification('Lütfen sadece TXT dosyası seçin!', 'error');
            }
        });


        // Custom search enter key
        document.getElementById('customSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performCustomSearch();
            }
        });
    }

    populateServices() {
        const servicesGrid = document.getElementById('servicesGrid');
        servicesGrid.innerHTML = '';

        Object.entries(this.services).forEach(([serviceName, serviceData]) => {
            const serviceBtn = document.createElement('div');
            serviceBtn.className = 'service-btn';
            serviceBtn.innerHTML = `
                <div class="service-icon">
                    <i class="${serviceData.icon}"></i>
                </div>
                <div class="service-name">${serviceName}</div>
                <div class="service-domain">${serviceData.domain}</div>
            `;
            serviceBtn.addEventListener('click', () => {
                this.extractService(serviceName, serviceData.domain);
            });
            servicesGrid.appendChild(serviceBtn);
        });
    }


    handleFileSelect(file) {
        if (!file) return;

        if (file.type !== 'text/plain') {
            this.showNotification('Lütfen sadece TXT dosyası seçin!', 'error');
            return;
        }

        // Dosya boyutu kontrolü - 500MB'dan büyükse uyar
        const maxSize = 500 * 1024 * 1024; // 500MB
        if (file.size > maxSize) {
            this.showNotification('Dosya çok büyük! Maksimum 500MB desteklenir. Daha küçük dosyalar kullanın.', 'warning');
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.fileContent = e.target.result;
            this.fileName = file.name;
            this.showFileInfo(file);
            
            const lines = this.fileContent.split('\n').length;
            const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
            this.showNotification(`Dosya yüklendi! (${sizeMB} MB, ${lines.toLocaleString()} satır)`, 'success');
        };
        reader.onerror = (e) => {
            console.error('Dosya okuma hatası:', e);
            this.showNotification('Dosya okuma hatası! Lütfen tekrar deneyin.', 'error');
        };
        reader.readAsText(file, 'UTF-8');
    }

    showFileInfo(file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');

        fileName.textContent = file.name;
        fileSize.textContent = this.formatFileSize(file.size);

        fileInfo.style.display = 'block';
        fileInfo.classList.add('fade-in');
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    removeFile() {
        this.fileContent = '';
        this.fileName = '';
        document.getElementById('fileInfo').style.display = 'none';
        document.getElementById('fileInput').value = '';
        this.showNotification('Dosya kaldırıldı!', 'info');
    }

    extractCredentialTokensFromText(text, removeDuplicates = true) {
        const results = [];
        
        // Format 1: https://domain.com:username:password veya http://domain.com:username:password
        const urlPattern1 = /https?:\/\/[^:]+:([^:]+):([^\s]+)/g;
        let urlMatch1;
        while ((urlMatch1 = urlPattern1.exec(text)) !== null) {
            const [, username, password] = urlMatch1;
            if (username && password && username.length >= 3 && password.length >= 3) {
                results.push(`${username}:${password}`);
            }
        }
        
        // Format 2: domain.com/:username:password veya domain/:username:password
        // Örnek: authenticate.riotgames.com/:riya:Roshan@358
        const urlPattern2 = /[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\/:([^:]+):([^\s]+)/g;
        let urlMatch2;
        while ((urlMatch2 = urlPattern2.exec(text)) !== null) {
            const [, username, password] = urlMatch2;
            if (username && password && username.length >= 3 && password.length >= 3) {
                results.push(`${username}:${password}`);
            }
        }
        
        // Sonra normal format - sadece kullanıcı:şifre (URL içermeyen)
        const lines = text.split('\n');
        for (const line of lines) {
            // URL formatları içeren satırları atla (artık yukarıda yakalandılar)
            if (line.includes('://') || /[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\/:/.test(line)) {
                continue;
            }
            
            // Normal kullanıcı:şifre formatını bul
            const tokens = line.split(/\s+/);
            for (const token of tokens) {
                if (token.includes(':')) {
                    const parts = token.split(':');
                    
                    // En az 2 parça olmalı (kullanıcı:şifre)
                    if (parts.length < 2) continue;
                    
                    // İlk parça kullanıcı adı, geri kalanlar şifre (şifrede : olabilir)
                    const user = parts[0];
                    const password = parts.slice(1).join(':');
                    
                    // Boş veya çok kısa değerleri atla
                    if (!user || !password || user.length < 3 || password.length < 3) {
                        continue;
                    }
                    
                    // URL içermeyen sadece kullanıcı:şifre formatı
                    if (user.includes('http') || password.includes('http') || user.includes('.com') || user.includes('.net')) {
                        continue;
                    }
                    
                    // Email validation
                    if (user.includes('@')) {
                        const emailParts = user.split('@');
                        if (emailParts.length !== 2 || !emailParts[1].includes('.')) {
                            if (user.length < 5) continue;
                        }
                    }
                    
                    results.push(`${user}:${password}`);
                }
            }
        }
        
        // Tekrarları kaldır (opsiyonel)
        return removeDuplicates ? [...new Set(results)] : results;
    }

    collectMatches(inputText, query, contextRadius = 2, removeDuplicates = true) {
        const queryLower = query.toLowerCase();
        const found = removeDuplicates ? new Set() : [];
        const lines = inputText.split('\n');
        
        // Büyük dosyalar için optimize edilmiş chunk processing
        const CHUNK_SIZE = 5000; // Daha büyük chunk size
        
        try {
            for (let start = 0; start < lines.length; start += CHUNK_SIZE) {
                const end = Math.min(start + CHUNK_SIZE, lines.length);
                const chunk = lines.slice(start, end);
                
                for (let idx = 0; idx < chunk.length; idx++) {
                    const line = chunk[idx];
                    if (line.toLowerCase().includes(queryLower)) {
                        const globalIdx = start + idx;
                        const startLine = Math.max(0, globalIdx - contextRadius);
                        const endLine = Math.min(lines.length, globalIdx + contextRadius + 1);

                        for (let j = startLine; j < endLine; j++) {
                            const credentials = this.extractCredentialTokensFromText(lines[j], false);
                            if (removeDuplicates) {
                                credentials.forEach(cred => found.add(cred));
                            } else {
                                found.push(...credentials);
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Arama sırasında hata:', error);
        }

        return removeDuplicates ? Array.from(found) : found;
    }

    showProgress(show = true) {
        const progressSection = document.getElementById('progressSection');
        if (show) {
            progressSection.style.display = 'block';
            progressSection.classList.add('slide-up');
        } else {
            progressSection.style.display = 'none';
        }
    }

    updateProgress(percent, text) {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        progressFill.style.width = `${percent}%`;
        progressText.textContent = text;
    }

    showResults(results) {
        try {
            this.currentResults = results; // Sonuçları sakla
            const resultsSection = document.getElementById('resultsSection');
            const resultsContainer = document.getElementById('resultsContainer');
            
            // İstatistikleri göster - hata olsa bile devam et
            try {
                this.showStatistics(results);
            } catch (error) {
                console.error('İstatistik gösterme hatası (devam ediliyor):', error);
            }
            
            // Önceki sonuçları temizle
            resultsContainer.innerHTML = '';
            
            if (Object.keys(results).length === 0) {
            resultsContainer.innerHTML = `
                <div class="result-item">
                    <div class="result-header">
                        <div class="result-title">
                            <i class="fas fa-info-circle"></i>
                            Sonuç Bulunamadı
                        </div>
                    </div>
                    <div class="result-content">Hiçbir hesap bulunamadı.</div>
                </div>
            `;
        } else {
            // Tüm sonuçları birleştir
            let totalCount = 0;
            
            Object.entries(results).forEach(([serviceName, accounts]) => {
                if (accounts.length > 0) {
                    totalCount += accounts.length;
                }
            });

            // Tüm sonuçları indirme/kopyalama butonları
            if (totalCount > 0) {
                const allResultsHeader = document.createElement('div');
                allResultsHeader.className = 'result-item fade-in';
                allResultsHeader.innerHTML = `
                    <div class="result-header">
                        <div class="result-title">
                            <i class="fas fa-download"></i>
                            Tüm Sonuçlar
                        </div>
                        <div class="result-count">${totalCount} hesap</div>
                    </div>
                    <div class="result-actions">
                        <button class="btn btn-primary btn-sm" id="downloadAllBtn">
                            <i class="fas fa-download"></i> Tümünü İndir
                        </button>
                        <button class="btn btn-success btn-sm" id="copyAllBtn">
                            <i class="fas fa-copy"></i> Tümünü Kopyala
                        </button>
                        <button class="btn btn-primary btn-sm" id="qrCodeBtn">
                            <i class="fas fa-qrcode"></i> QR Kod
                        </button>
                    </div>
                `;
                resultsContainer.appendChild(allResultsHeader);
                
                // Event listeners ekle
                setTimeout(() => {
                    const downloadBtn = document.getElementById('downloadAllBtn');
                    const copyBtn = document.getElementById('copyAllBtn');
                    const qrBtn = document.getElementById('qrCodeBtn');
                    if (downloadBtn) {
                        downloadBtn.addEventListener('click', () => {
                            this.downloadAllResults(results);
                        });
                    }
                    if (copyBtn) {
                        copyBtn.addEventListener('click', () => {
                            this.copyAllResults(results);
                        });
                    }
                    if (qrBtn) {
                        qrBtn.addEventListener('click', () => {
                            this.showQRCode(results);
                        });
                    }
                }, 100);
            }

            // Her servis için ayrı sonuçlar - lazy loading
            Object.entries(results).forEach(([serviceName, accounts]) => {
                if (accounts.length > 0) {
                    const resultItem = document.createElement('div');
                    resultItem.className = 'result-item fade-in';
                    
                    // Büyük sonuçlar için sadece ilk 100 hesabı göster
                    const displayAccounts = accounts.length > 100 ? accounts.slice(0, 100) : accounts;
                    const hasMore = accounts.length > 100;
                    
                    resultItem.innerHTML = `
                        <div class="result-header">
                            <div class="result-title">
                                <i class="fas fa-check-circle"></i>
                                ${serviceName}
                            </div>
                            <div class="result-count">${accounts.length} hesap</div>
                        </div>
                        <div class="result-content scrollable">
                            ${displayAccounts.join('\n')}
                            ${hasMore ? `\n\n... ve ${accounts.length - 100} hesap daha` : ''}
                        </div>
                        <div class="result-actions">
                            <button class="btn btn-primary btn-sm download-service-btn" data-service="${serviceName}">
                                <i class="fas fa-download"></i> İndir
                            </button>
                            <button class="btn btn-success btn-sm copy-service-btn" data-service="${serviceName}">
                                <i class="fas fa-copy"></i> Kopyala
                            </button>
                        </div>
                    `;
                    resultsContainer.appendChild(resultItem);
                    
                    // Event listeners ekle
                    setTimeout(() => {
                        const downloadBtn = resultItem.querySelector('.download-service-btn');
                        const copyBtn = resultItem.querySelector('.copy-service-btn');
                        if (downloadBtn) {
                            downloadBtn.addEventListener('click', () => {
                                this.downloadServiceResults(serviceName, accounts);
                            });
                        }
                        if (copyBtn) {
                            copyBtn.addEventListener('click', () => {
                                this.copyServiceResults(accounts);
                            });
                        }
                    }, 100);
                }
            });
        }

        resultsSection.style.display = 'block';
        resultsSection.classList.add('slide-up');
        } catch (error) {
            console.error('Sonuç gösterme hatası:', error);
            this.showNotification('Sonuçlar gösterilirken hata oluştu, ancak veriler işlendi.', 'warning');
        }
    }

    downloadResults(serviceName, content) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${serviceName} hesapları.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showNotification(`${serviceName} hesapları indirildi!`, 'success');
    }

    downloadServiceResults(serviceName, accounts) {
        const content = accounts.join('\n');
        this.downloadResults(serviceName, content);
    }

    copyServiceResults(accounts) {
        const content = accounts.join('\n');
        this.copyToClipboard(content);
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Panoya kopyalandı!', 'success');
        }).catch(() => {
            this.showNotification('Kopyalama başarısız!', 'error');
        });
    }

    downloadAllResults(results) {
        let allContent = '';
        let totalCount = 0;

        Object.entries(results).forEach(([serviceName, accounts]) => {
            if (accounts.length > 0) {
                allContent += `\n=== ${serviceName} ===\n${accounts.join('\n')}\n`;
                totalCount += accounts.length;
            }
        });

        if (allContent.trim()) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const blob = new Blob([allContent.trim()], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Tüm_Hesaplar_${timestamp}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showNotification(`${totalCount} hesap indirildi!`, 'success');
        } else {
            this.showNotification('İndirilecek hesap bulunamadı!', 'error');
        }
    }

    copyAllResults(results) {
        let allContent = '';
        let totalCount = 0;

        Object.entries(results).forEach(([serviceName, accounts]) => {
            if (accounts.length > 0) {
                allContent += `\n=== ${serviceName} ===\n${accounts.join('\n')}\n`;
                totalCount += accounts.length;
            }
        });

        if (allContent.trim()) {
            navigator.clipboard.writeText(allContent.trim()).then(() => {
                this.showNotification(`${totalCount} hesap panoya kopyalandı!`, 'success');
            }).catch(() => {
                this.showNotification('Kopyalama başarısız!', 'error');
            });
        } else {
            this.showNotification('Kopyalanacak hesap bulunamadı!', 'error');
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius-sm);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 500;
            animation: slideInRight 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    async extractService(serviceName, domain) {
        if (this.isProcessing) {
            this.showNotification('Başka bir işlem devam ediyor. Lütfen bekleyin...', 'warning');
            return;
        }

        if (!this.fileContent) {
            this.showNotification('Lütfen önce bir dosya yükleyin!', 'error');
            return;
        }

        // Önceki sonuçlar varsa uyarı göster
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection.style.display !== 'none') {
            const confirmed = await this.showModal(
                'Uyarı', 
                'Önceki ayıklama sonuçları temizlenecek ve yeni ayıklama yapılacak. Devam etmek istiyor musunuz?'
            );
            if (!confirmed) {
                return;
            }
            this.clearResults();
        }

        this.isProcessing = true;
        this.setButtonsState(true);
        this.showProgress(true);
        this.updateProgress(10, `${serviceName} hesapları ayıklanıyor...`);

        try {
            const matches = await this.collectMatchesAsync(this.fileContent, domain);
            
            this.updateProgress(100, `${matches.length} ${serviceName} hesabı bulundu!`);
            
            const results = {};
            if (matches.length > 0) {
                results[serviceName] = matches;
            }
            
            this.showResults(results);
            this.showProgress(false);
            
            if (matches.length > 0) {
                this.showNotification(`${matches.length} ${serviceName} hesabı bulundu!`, 'success');
            } else {
                this.showNotification(`${serviceName} hesabı bulunamadı.`, 'info');
            }
            
        } catch (error) {
            this.showProgress(false);
            this.showNotification(`Ayıklama hatası: ${error.message || 'Bilinmeyen hata'}. Daha küçük dosya deneyin.`, 'error');
            console.error('Servis ayıklama hatası:', error);
        } finally {
            this.isProcessing = false;
            this.setButtonsState(false);
        }
    }

    async collectMatchesAsync(inputText, query, removeDuplicates = true) {
        const queryLower = query.toLowerCase();
        const found = removeDuplicates ? new Set() : [];
        const lines = inputText.split('\n');
        
        // Büyük dosyalar için optimize edilmiş chunk processing
        const CHUNK_SIZE = 10000; // Daha büyük chunk size
        const totalChunks = Math.ceil(lines.length / CHUNK_SIZE);
        
        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
            const start = chunkIndex * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, lines.length);
            const chunk = lines.slice(start, end);
            
            // UI güncelleme sıklığını azalt - sadece her 10 chunk'ta bir
            if (chunkIndex % 10 === 0 || chunkIndex === totalChunks - 1) {
                const progress = 10 + (80 * (chunkIndex + 1) / totalChunks);
                this.updateProgress(progress, `İşleniyor... ${Math.floor((chunkIndex + 1) / totalChunks * 100)}%`);
                await this.delay(0); // Minimal delay - sadece UI'yi güncelle
            }
            
            // Chunk içinde arama - optimize edilmiş
            try {
                for (let idx = 0; idx < chunk.length; idx++) {
                    const line = chunk[idx];
                    if (line.toLowerCase().includes(queryLower)) {
                        // Satırda arama terimi varsa hesapları çıkar
                        const credentials = this.extractCredentialTokensFromText(line, false);
                        if (removeDuplicates) {
                            credentials.forEach(cred => found.add(cred));
                        } else {
                            found.push(...credentials);
                        }
                    }
                }
            } catch (error) {
                console.error(`Chunk ${chunkIndex} işlenirken hata:`, error);
                // Hatayı logla ama devam et
            }
        }

        return removeDuplicates ? Array.from(found) : found;
    }

    async performCustomSearch() {
        if (this.isProcessing) {
            this.showNotification('Başka bir işlem devam ediyor. Lütfen bekleyin...', 'warning');
            return;
        }

        const searchInput = document.getElementById('customSearch').value.trim();
        if (!searchInput) {
            this.showNotification('Lütfen arama terimi girin!', 'error');
            return;
        }

        if (!this.fileContent) {
            this.showNotification('Lütfen önce bir dosya yükleyin!', 'error');
            return;
        }

        // Birden fazla arama terimi - virgül veya noktalı virgülle ayır
        const searchTerms = searchInput.split(/[,;]+/).map(term => term.trim()).filter(term => term.length > 0);
        
        if (searchTerms.length === 0) {
            this.showNotification('Geçerli arama terimi bulunamadı!', 'error');
            return;
        }

        // Duplicate temizleme ayarı
        const removeDuplicates = document.getElementById('removeDuplicates').checked;

        // Önceki sonuçlar varsa uyarı göster
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection.style.display !== 'none') {
            const confirmed = await this.showModal(
                'Uyarı', 
                'Önceki ayıklama sonuçları temizlenecek ve yeni ayıklama yapılacak. Devam etmek istiyor musunuz?'
            );
            if (!confirmed) {
                return;
            }
            this.clearResults();
        }

        this.isProcessing = true;
        this.setButtonsState(true);
        this.showProgress(true);
        
        const totalTerms = searchTerms.length;
        this.updateProgress(5, `${totalTerms} arama terimi işleniyor...`);

        try {
            const results = {};
            let totalFound = 0;

            for (let i = 0; i < totalTerms; i++) {
                const searchTerm = searchTerms[i];
                this.updateProgress(5 + (90 * (i + 1) / totalTerms), `'${searchTerm}' aranıyor... (${i + 1}/${totalTerms})`);
                
                const matches = await this.collectMatchesAsync(this.fileContent, searchTerm, removeDuplicates);
                
                if (matches.length > 0) {
                    results[searchTerm] = matches;
                    totalFound += matches.length;
                }
                
                await this.delay(10);
            }
            
            this.updateProgress(100, `Tamamlandı! ${totalFound} hesap bulundu.`);
            
            this.showResults(results);
            this.showProgress(false);
            
            if (totalFound > 0) {
                this.showNotification(`${Object.keys(results).length} aramada toplam ${totalFound} hesap bulundu!`, 'success');
            } else {
                this.showNotification('Hiçbir hesap bulunamadı.', 'info');
            }
            
        } catch (error) {
            this.showProgress(false);
            this.showNotification(`İşlem hatası: ${error.message || 'Bilinmeyen hata'}. Lütfen tekrar deneyin.`, 'error');
            console.error('Özel arama hatası:', error);
        } finally {
            this.isProcessing = false;
            this.setButtonsState(false);
        }
    }

    async extractAllServices() {
        if (this.isProcessing) {
            this.showNotification('Başka bir işlem devam ediyor. Lütfen bekleyin...', 'warning');
            return;
        }

        if (!this.fileContent) {
            this.showNotification('Lütfen önce bir dosya yükleyin!', 'error');
            return;
        }

        // Önceki sonuçlar varsa uyarı göster
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection.style.display !== 'none') {
            const confirmed = await this.showModal(
                'Uyarı', 
                'Önceki ayıklama sonuçları temizlenecek ve yeni ayıklama yapılacak. Devam etmek istiyor musunuz?'
            );
            if (!confirmed) {
                return;
            }
            this.clearResults();
        }

        this.isProcessing = true;
        this.setButtonsState(true);
        this.showProgress(true);
        this.updateProgress(5, 'Tüm servisler ayıklanıyor...');

        try {
            const results = {};
            let totalFound = 0;
            let servicesFound = 0;

            const serviceEntries = Object.entries(this.services);
            
            for (let i = 0; i < serviceEntries.length; i++) {
                const [serviceName, serviceData] = serviceEntries[i];
                
                this.updateProgress(5 + (90 * (i + 1) / serviceEntries.length), `${serviceName} işleniyor... (${i + 1}/${serviceEntries.length})`);
                
                try {
                    const matches = await this.collectMatchesAsync(this.fileContent, serviceData.domain);
                    
                    if (matches.length > 0) {
                        results[serviceName] = matches;
                        totalFound += matches.length;
                        servicesFound++;
                    }
                } catch (error) {
                    console.error(`${serviceName} işlenirken hata:`, error);
                    // Bu servisi atla, diğerlerine devam et
                }
                
                // Her servis arasında minimal delay
                await this.delay(1);
            }

            this.updateProgress(100, `Tamamlandı! ${servicesFound} serviste toplam ${totalFound} hesap bulundu.`);
            
            this.showResults(results);
            this.showProgress(false);
            
            this.showNotification(`Tüm servisler işlendi! ${servicesFound} serviste toplam ${totalFound} hesap bulundu.`, 'success');
            
        } catch (error) {
            this.showProgress(false);
            // Eğer bazı sonuçlar varsa onları göster
            if (Object.keys(results).length > 0) {
                this.showResults(results);
                this.showNotification(`Kısmi sonuç: ${servicesFound} serviste ${totalFound} hesap bulundu. Bazı servisler hata verdi.`, 'warning');
            } else {
                this.showNotification(`Toplu ayıklama hatası: ${error.message || 'Bilinmeyen hata'}`, 'error');
            }
            console.error('Toplu ayıklama hatası:', error);
        } finally {
            this.isProcessing = false;
            this.setButtonsState(false);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Sonuçları temizle
    clearResults() {
        const resultsSection = document.getElementById('resultsSection');
        const resultsContainer = document.getElementById('resultsContainer');
        const statisticsSection = document.getElementById('statisticsSection');
        
        resultsContainer.innerHTML = '';
        resultsSection.style.display = 'none';
        statisticsSection.style.display = 'none';
        
        // Progress bar'ı da temizle
        const progressSection = document.getElementById('progressSection');
        progressSection.style.display = 'none';
        
        // Grafikleri temizle
        if (this.barChart) {
            this.barChart.destroy();
            this.barChart = null;
        }
        if (this.pieChart) {
            this.pieChart.destroy();
            this.pieChart = null;
        }
        
        this.showNotification('Önceki sonuçlar temizlendi.', 'info');
    }

    // İstatistikleri göster
    showStatistics(results) {
        try {
            const statisticsSection = document.getElementById('statisticsSection');
            statisticsSection.style.display = 'block';
            statisticsSection.classList.add('fade-in');

            // Toplam hesapları hesapla
            let totalAccounts = 0;
            let totalServices = 0;
            let topService = '-';
            let topServiceCount = 0;
            
            // Duplicate hesabı için optimize edilmiş yöntem - tüm hesapları hafızaya almadan
            const accountSet = new Set();
            let duplicateCount = 0;

            Object.entries(results).forEach(([serviceName, accounts]) => {
                if (accounts.length > 0) {
                    totalAccounts += accounts.length;
                    totalServices++;
                    
                    // Duplicate hesaplama - sadece gerekiyorsa
                    accounts.forEach(acc => {
                        if (accountSet.has(acc)) {
                            duplicateCount++;
                        } else {
                            accountSet.add(acc);
                        }
                    });
                    
                    if (accounts.length > topServiceCount) {
                        topServiceCount = accounts.length;
                        topService = serviceName;
                    }
                }
            });

            // İstatistik kartlarını güncelle
            this.animateCounter('totalAccounts', totalAccounts);
            this.animateCounter('totalServices', totalServices);
            document.getElementById('topService').textContent = topService;
            this.animateCounter('duplicateCount', duplicateCount);

            // Grafikleri çiz - SADECE makul veri boyutu varsa
            // 50.000'den fazla hesap varsa grafik çizme (performans için)
            if (totalAccounts < 50000 && totalServices < 50) {
                this.createCharts(results);
            } else {
                // Grafik alanını gizle ve bilgi göster
                const chartsContainer = document.querySelector('.charts-container');
                if (chartsContainer) {
                    chartsContainer.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; background: var(--dark-surface-hover); border-radius: var(--border-radius-sm); border: 1px solid var(--dark-border);">
                            <i class="fas fa-chart-bar" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                            <p style="color: var(--text-secondary); font-size: 1rem; margin-bottom: 0.5rem;">
                                <strong>Grafik gösterimi devre dışı</strong>
                            </p>
                            <p style="color: var(--text-muted); font-size: 0.875rem;">
                                Çok fazla veri bulundu (${totalAccounts.toLocaleString()} hesap). Performans için grafikler gösterilmiyor.
                            </p>
                        </div>
                    `;
                }
                console.log('Grafik çizimi atlandı - çok fazla veri:', totalAccounts);
            }
        } catch (error) {
            console.error('İstatistik gösterme hatası:', error);
            // İstatistik hatası tüm işlemi durdurmasın
        }
    }

    // Sayaç animasyonu
    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        const duration = 1000;
        const steps = 30;
        const increment = targetValue / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= targetValue) {
                element.textContent = targetValue;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, duration / steps);
    }

    // Grafikleri oluştur
    createCharts(results) {
        try {
            // Önceki grafikleri temizle
            if (this.barChart) {
                this.barChart.destroy();
                this.barChart = null;
            }
            if (this.pieChart) {
                this.pieChart.destroy();
                this.pieChart = null;
            }

            // Veri boyutu kontrolü
            let totalAccounts = 0;
            Object.values(results).forEach(accounts => {
                totalAccounts += accounts.length;
            });

            // Çok büyük veri setinde grafik çizme
            if (totalAccounts > 50000) {
                console.log('Grafik için çok fazla veri:', totalAccounts);
                return;
            }

            const labels = [];
            const data = [];
            const colors = [];

        // Renk paleti
        const colorPalette = [
            'rgba(59, 130, 246, 0.8)',   // Mavi
            'rgba(139, 92, 246, 0.8)',   // Mor
            'rgba(16, 185, 129, 0.8)',   // Yeşil
            'rgba(245, 158, 11, 0.8)',   // Turuncu
            'rgba(239, 68, 68, 0.8)',    // Kırmızı
            'rgba(236, 72, 153, 0.8)',   // Pembe
            'rgba(6, 182, 212, 0.8)',    // Turkuaz
            'rgba(168, 85, 247, 0.8)',   // Menekşe
            'rgba(34, 197, 94, 0.8)',    // Lime
            'rgba(251, 146, 60, 0.8)',   // Amber
            'rgba(249, 115, 22, 0.8)',   // Orange
            'rgba(168, 162, 158, 0.8)',  // Stone
            'rgba(99, 102, 241, 0.8)',   // Indigo
            'rgba(20, 184, 166, 0.8)',   // Teal
            'rgba(132, 204, 22, 0.8)',   // Lime
        ];

        // Sonuçları topla ve sırala - sadece hesap SAYISI ile çalış (bellek tasarrufu)
        const sortedResults = Object.entries(results)
            .filter(([_, accounts]) => accounts.length > 0)
            .map(([name, accounts]) => [name, accounts.length]) // Sadece sayı
            .sort((a, b) => b[1] - a[1]);

        // Çok fazla servis varsa sadece top 15'i göster
        const limitedResults = sortedResults.slice(0, 15);
        
        if (sortedResults.length > 15) {
            // Geri kalan servislerin toplamını "Diğerleri" olarak ekle
            let othersCount = 0;
            for (let i = 15; i < sortedResults.length; i++) {
                othersCount += sortedResults[i][1];
            }
            if (othersCount > 0) {
                limitedResults.push(['Diğerleri', othersCount]);
            }
        }

        limitedResults.forEach(([serviceName, count], index) => {
            labels.push(serviceName);
            data.push(count);
            colors.push(colorPalette[index % colorPalette.length]);
        });

        // Grafik elemanlarını kontrol et
        const barCanvas = document.getElementById('barChart');
        const pieCanvas = document.getElementById('pieChart');
        
        if (!barCanvas || !pieCanvas) {
            console.error('Grafik canvas elemanları bulunamadı');
            return;
        }

        // Bar Chart
        const barCtx = barCanvas.getContext('2d');
        this.barChart = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Hesap Sayısı',
                    data: data,
                    backgroundColor: colors,
                    borderColor: colors.map(c => c.replace('0.8', '1')),
                    borderWidth: 2,
                    borderRadius: 8,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        padding: 12,
                        titleColor: '#f9fafb',
                        bodyColor: '#d1d5db',
                        borderColor: '#374151',
                        borderWidth: 1,
                        displayColors: true,
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + context.parsed.y + ' hesap';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#9ca3af',
                            font: {
                                family: 'Inter'
                            }
                        },
                        grid: {
                            color: 'rgba(55, 65, 81, 0.3)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#9ca3af',
                            font: {
                                family: 'Inter'
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

        // Pie Chart
        const pieCtx = pieCanvas.getContext('2d');
        this.pieChart = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderColor: '#111827',
                    borderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#d1d5db',
                            font: {
                                family: 'Inter',
                                size: 11
                            },
                            padding: 15,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        padding: 12,
                        titleColor: '#f9fafb',
                        bodyColor: '#d1d5db',
                        borderColor: '#374151',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return label + ': ' + value + ' hesap (' + percentage + '%)';
                            }
                        }
                    }
                }
            }
        });
        } catch (error) {
            console.error('Grafik oluşturma hatası:', error);
            // Grafik hatası için bildirim gösterme - sessizce logla
            const chartsContainer = document.querySelector('.charts-container');
            if (chartsContainer) {
                chartsContainer.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; background: var(--dark-surface-hover); border-radius: var(--border-radius-sm);">
                        <i class="fas fa-exclamation-circle" style="font-size: 2rem; color: var(--warning-color); margin-bottom: 1rem;"></i>
                        <p style="color: var(--text-secondary);">Grafikler yüklenemedi, ancak sonuçlar görüntülenebilir.</p>
                    </div>
                `;
            }
        }
    }

    // QR Kod göster
    showQRCode(results) {
        // Tüm sonuçları birleştir
        let allContent = '';
        let totalAccounts = 0;
        
        Object.entries(results).forEach(([serviceName, accounts]) => {
            if (accounts.length > 0) {
                totalAccounts += accounts.length;
                // Büyük dosyalar için limit koy - her servisten max 100 hesap
                const limitedAccounts = accounts.slice(0, 100);
                allContent += `\n=== ${serviceName} ===\n${limitedAccounts.join('\n')}\n`;
                if (accounts.length > 100) {
                    allContent += `... ve ${accounts.length - 100} hesap daha\n`;
                }
            }
        });

        if (!allContent.trim()) {
            this.showNotification('QR kod oluşturmak için hesap bulunamadı!', 'error');
            return;
        }

        // QR kod boyut limiti kontrolü (QR kod max ~4000 karakter destekler)
        if (allContent.length > 3000) {
            this.showNotification('Sonuçlar QR kod için çok büyük! Lütfen daha az servis seçin veya sonuçları indirin.', 'warning');
            return;
        }

        // Modal içeriğini oluştur
        const modalOverlay = document.getElementById('modalOverlay');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        const modalBody = document.querySelector('.modal-body');

        modalTitle.textContent = 'QR Kod';
        
        // QR kod için özel içerik
        modalBody.innerHTML = `
            <div class="qr-modal-content">
                <p style="color: var(--text-secondary); margin-bottom: 1rem;">
                    Sonuçları mobil cihazınıza aktarmak için QR kodu tarayın
                </p>
                <div class="qr-code-container" id="qrcode"></div>
                <p style="color: var(--text-muted); font-size: 0.875rem; margin-top: 1rem;">
                    ${Object.keys(results).length} servis • ${allContent.split('\n').filter(l => l.includes(':')).length} hesap
                </p>
            </div>
        `;

        modalOverlay.style.display = 'flex';

        // Modal footer'ı gizle
        const modalFooter = document.querySelector('.modal-footer');
        modalFooter.style.display = 'none';

        // QR kod oluştur
        setTimeout(() => {
            const qrcodeDiv = document.getElementById('qrcode');
            qrcodeDiv.innerHTML = ''; // Önceki QR'ı temizle
            
            try {
                new QRCode(qrcodeDiv, {
                    text: allContent.trim(),
                    width: 256,
                    height: 256,
                    colorDark: "#000000",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.M
                });
            } catch (error) {
                console.error('QR kod oluşturulamadı:', error);
                qrcodeDiv.innerHTML = '<p style="color: var(--danger-color);">QR kod oluşturulamadı. İçerik çok büyük olabilir.</p>';
            }
        }, 100);

        // Kapatma
        const modalClose = document.getElementById('modalClose');
        const closeModal = () => {
            modalOverlay.style.display = 'none';
            modalFooter.style.display = 'flex';
            modalMessage.innerHTML = '';
        };

        modalClose.onclick = closeModal;
        modalOverlay.onclick = (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        };
    }

    // Modal fonksiyonları
    showModal(title, message) {
        return new Promise((resolve) => {
            const modalOverlay = document.getElementById('modalOverlay');
            const modalTitle = document.getElementById('modalTitle');
            const modalMessage = document.getElementById('modalMessage');
            const modalClose = document.getElementById('modalClose');
            const modalCancel = document.getElementById('modalCancel');
            const modalConfirm = document.getElementById('modalConfirm');

            modalTitle.textContent = title;
            modalMessage.textContent = message;
            modalOverlay.style.display = 'flex';

            const closeModal = (result) => {
                modalOverlay.style.display = 'none';
                resolve(result);
            };

            modalClose.onclick = () => closeModal(false);
            modalCancel.onclick = () => closeModal(false);
            modalConfirm.onclick = () => closeModal(true);
            
            // ESC tuşu ile kapatma
            const handleEsc = (e) => {
                if (e.key === 'Escape') {
                    closeModal(false);
                    document.removeEventListener('keydown', handleEsc);
                }
            };
            document.addEventListener('keydown', handleEsc);
        });
    }

    // Butonları devre dışı bırak/etkinleştir
    setButtonsState(disabled) {
        // Servis butonları
        const serviceButtons = document.querySelectorAll('.service-btn');
        serviceButtons.forEach(btn => {
            btn.style.opacity = disabled ? '0.5' : '1';
            btn.style.pointerEvents = disabled ? 'none' : 'auto';
            btn.style.cursor = disabled ? 'not-allowed' : 'pointer';
        });

        // Özel arama butonu
        const customSearchBtn = document.querySelector('.search-form .btn');
        if (customSearchBtn) {
            customSearchBtn.disabled = disabled;
            customSearchBtn.style.opacity = disabled ? '0.5' : '1';
        }

        // Tüm servisleri ayıkla butonu
        const extractAllBtn = document.querySelector('.extract-all-container .btn');
        if (extractAllBtn) {
            extractAllBtn.disabled = disabled;
            extractAllBtn.style.opacity = disabled ? '0.5' : '1';
        }

        // Dosya seçme butonu
        const fileSelectBtn = document.querySelector('.file-upload-area .btn');
        if (fileSelectBtn) {
            fileSelectBtn.disabled = disabled;
            fileSelectBtn.style.opacity = disabled ? '0.5' : '1';
        }

        // Dosya yükleme alanı
        const fileUploadArea = document.getElementById('fileUploadArea');
        if (fileUploadArea) {
            fileUploadArea.style.pointerEvents = disabled ? 'none' : 'auto';
            fileUploadArea.style.opacity = disabled ? '0.7' : '1';
        }

        // Context slider
        const contextSlider = document.getElementById('contextRadius');
        if (contextSlider) {
            contextSlider.disabled = disabled;
            contextSlider.style.opacity = disabled ? '0.5' : '1';
        }

        // Custom search input
        const customSearchInput = document.getElementById('customSearch');
        if (customSearchInput) {
            customSearchInput.disabled = disabled;
            customSearchInput.style.opacity = disabled ? '0.5' : '1';
        }
    }
}

// Global functions for HTML onclick events
function removeFile() {
    app.removeFile();
}

function performCustomSearch() {
    app.performCustomSearch();
}

function extractAllServices() {
    app.extractAllServices();
}

function downloadAllResults() {
    app.downloadAllResults();
}

function copyAllResults() {
    app.copyAllResults();
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new EzwinLogExtractor();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
