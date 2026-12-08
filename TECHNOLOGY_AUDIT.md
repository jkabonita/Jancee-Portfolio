# Portfolio technology audit

Reviewed: November 29, 2026

This audit records the public GitHub source used to update Jancee Kenn Escuro Abonita’s portfolio. It covers the nine displayed repositories, application code, dependency manifests, routes, and project documentation. Links below point to the exact reviewed commits.

## What the portfolio can accurately emphasize

- **Application programming languages:** PHP, JavaScript, TypeScript, and Python. TypeScript is visible in GRAMATECHA’s Vue components; Python is used in the vision/device projects and the SK OCR companion service.
- **Query language:** SQL, used with relational databases.
- **Markup, templates, and styling:** HTML, CSS, and Blade.
- **Frameworks and libraries:** Laravel, CodeIgniter, Vue, Livewire, Inertia, Flask, FastAPI, PyTorch, OpenCV, and others in the project-specific records.
- **Tools and platforms:** Git, Composer, npm/Vite, Docker, Raspberry Pi, and documented web-server/deployment tools.
- **This portfolio website:** static HTML, custom CSS, and vanilla JavaScript. No framework build step or Tailwind CDN is required.

GitHub language byte totals can include checked-in third-party and generated files. They do not establish personal proficiency, authorship, time spent, or the primary application architecture. The portfolio uses source-supported application languages rather than treating every detected language as a skill.

## Project language map

| Project | Application languages | Frameworks and primary tools |
| --- | --- | --- |
| DEJAVOTE | PHP, JavaScript | Laravel 12, Blade, Alpine.js, Tailwind CSS, Firebase Auth, Dompdf, Smalot PDF Parser, SQLite |
| PRODAXSYS | PHP, JavaScript | CodeIgniter 4, Bootstrap, jQuery, MySQL, Endroid QR Code, OCR, mPDF / Dompdf, Docker |
| EcoPrint | PHP, Python, JavaScript | Ultralytics YOLOv8n / PyTorch, OpenCV, NumPy, Tkinter, Pillow, qrcode, pyscard / PC/SC, RPi.GPIO, Requests; Raspberry Pi 4, RFID/NFC, HC-SR04, servo gates; CodeIgniter 4, MySQL, JWT |
| GRAMATECHA | PHP, TypeScript, JavaScript | Laravel, Vue 3, TypeScript, Inertia.js, Tailwind CSS, PDF.js, PHPPresentation, MySQL |
| MASROPLAN | PHP, JavaScript | CodeIgniter 4, Bootstrap, FullCalendar, MySQL, Google OAuth, Semaphore SMS, Dompdf |
| Buyo Leaf Classifier | Python | PyTorch, torchvision, OpenCV, Flask, Tkinter, Raspberry Pi, RPi.GPIO, Adafruit ServoKit |
| Sangguniang Kabataan Management System | PHP, JavaScript, Python | Laravel 10, Livewire 3, Tailwind CSS, MySQL, FastAPI, PaddleOCR, Dompdf, Yajra DataTables |
| SSC Website | PHP, JavaScript | Vanilla PHP, Tailwind CSS, Flowbite, PDF.js, TCPDF, MySQL / mysqli |
| MTK Unlock Toolkit | Python | Python, PySide6, PyUSB, PySerial, PyCryptodome, MTKClient |

## Scope notes

- **DEJAVOTE:** Laravel 12, Firebase sign-in, hashed/expiring OTP, Smalot PDF parsing, custom XLSX ZIP/XML import, eligibility rules, transactional vote records and result caching were cross-checked. SQLite is the checked default; MySQL/PostgreSQL are configurable. No load, concurrency or security test was rerun.
- **PRODAXSYS:** CodeIgniter/PHP, cashier payment-state and official-receipt tracking, Endroid/Zxing QR services, OpenSSL payload helper, OCR.space/local Tesseract paths, and Levenshtein/similar_text document matching were inspected. Online-payment purpose and guard-side cached offline access are owner-confirmed operating details. GCash, PayMongo, payment webhooks and Nginx were not established by the inspected paths, so they are excluded from verified stack claims. Docker defines PHP/Apache, MySQL and phpMyAdmin.
- **EcoPrint:** expanded source review on November 29, 2026, covering the Python recycling-machine entry point, Tkinter GUI, QR receipt display and heartbeat sender alongside the PHP web portal. Confirmed RFID/NFC UID access through pyscard / PC/SC, YOLO/PyTorch detection, HC-SR04 distance thresholds, size-based credit mapping, GPIO/PWM servo sorting and chute-clearing logic. RPLCD and PySerial are declared peripheral dependencies, not confirmed active LCD/printer instances in the reviewed entry point. No new model-accuracy or latency claims were inferred.
- **GRAMATECHA:** Laravel/Vue/Inertia uses TypeScript components and MySQL. PDF.js canvas rendering, ZIP/XML PPTX extraction, PHPPresentation generation, HTTP Range video responses and quiz percentage scoring are source-supported. Ghostscript/FFmpeg helpers are conditional on installed executables; Cloudinary is declared in npm but not inferred as the active storage backend.
- **MASROPLAN:** CodeIgniter/MySQL, Bootstrap/jQuery, FullCalendar, DataTables, Select2, Google OAuth, Semaphore SMS and rule-based rotation/assignment workflows were inspected. Reporting controllers instantiate Dompdf, which is absent from the root composer.json; the site labels that as a controller integration. No AI scheduler or named optimization solver is inferred.
- **Buyo Leaf Classifier:** The main client supports checkpoint-selected ConvNeXt-Tiny, EfficientNetV2-S or ResNet-50 with PyTorch/torchvision. OpenCV color/morphology/defect analysis and multi-frame agreement are present. The Flask/Pi and carousel paths include Picamera2/USB capture, GPIO, ServoKit/PCA9685 and calibrated step-based positioning. Ensemble/training/evaluation scripts are separate paths. The LLM extension remains owner-described with no provider or deployed model inferred; physical devices and model benchmarks were not retested.
- **Sangguniang Kabataan Management System:** Laravel/Livewire is the main application; Python/FastAPI/PaddleOCR is an OCR companion called through Guzzle. The OCR controller includes image preprocessing and configurable OCR.space fallback. ID normalization, regex validation and profile lookup are implemented; Luhn checking is optional and disabled by default. The DocumentAiIdParser placeholder is not counted as a working Google Document AI integration. Gmail and FullCalendar interfaces were also inspected.
- **SSC Website:** The backend is standalone PHP/MySQL with session login and mysqli prepared queries. Tailwind/Flowbite includes, PDF.js viewer and TCPDF report code are verified. attendance.php embeds an external portal, and officers.php is public information rather than a verified local officer CRUD module. The viewer CDN build is not assumed to equal the npm package version.
- **MTK Unlock Toolkit:** PySide6 launchers and Qt progress/thread coordination call imported upstream mtkclient modules. PyUSB, PySerial and cryptography packages are declared dependencies; the full upstream core is absent from this tree. Community/GPL-3.0 attribution and explicitly dated popularity figures are preserved. The existing mtk_gui snapshot has a Python syntax issue near getDevInfo, so source/dependency inspection is not represented as a successful runtime or device test.

Other experience recorded in the résumé is not invalidated merely because it is absent from public repositories. Internship and leadership history were preserved. Client affiliations and résumé-reported usage/performance metrics are personal records, not independently verified by this source review.

## Reviewed sources

### DEJAVOTE

Repository: [DIGIVote](https://github.com/jkabonita/DIGIVote)

Source details expanded: November 29, 2026.

Reviewed commit: `b13fcd9830ce551a6666a23b0bef910d8d453083`

- [composer.json](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/composer.json)
- [package.json](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/package.json)
- [app/Http/Controllers/VotingController.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Http/Controllers/VotingController.php)
- [app/Http/Controllers/ResultController.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Http/Controllers/ResultController.php)
- [app/Http/Controllers/EnrollmentOtpController.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Http/Controllers/EnrollmentOtpController.php)
- [public/js/google-auth.js](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/public/js/google-auth.js)
- [app/Http/Controllers/Admin/UserListController.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Http/Controllers/Admin/UserListController.php)
- [app/Services/PdfStudentIdExtractor.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Services/PdfStudentIdExtractor.php)
- [app/Services/XlsxStudentListImporter.php](https://github.com/jkabonita/DIGIVote/blob/b13fcd9830ce551a6666a23b0bef910d8d453083/app/Services/XlsxStudentListImporter.php)

### PRODAXSYS

Repository: [CSPC---Production-and-Auxiliary-Services](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services)

Source details expanded: November 29, 2026.

Reviewed commit: `7ab422de938b66f8d2bd8fcec647960dbb7e017a`

- [composer.json](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/composer.json)
- [app/Controllers/Student/CheckoutController.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Controllers/Student/CheckoutController.php)
- [app/Controllers/Cashier/Dashboard.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Controllers/Cashier/Dashboard.php)
- [app/Services/QRCodeService.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Services/QRCodeService.php)
- [app/Services/QREncryptionService.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Services/QREncryptionService.php)
- [app/Services/OCRService.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Services/OCRService.php)
- [app/Services/DocumentMatchingService.php](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/app/Services/DocumentMatchingService.php)
- [Dockerfile](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/Dockerfile)
- [docker-compose.yml](https://github.com/jkabonita/CSPC---Production-and-Auxiliary-Services/blob/7ab422de938b66f8d2bd8fcec647960dbb7e017a/docker-compose.yml)

### EcoPrint

Repository: [EcoPrint-RVM-WebApp](https://github.com/jkabonita/EcoPrint-RVM-WebApp)

Source details expanded: November 29, 2026.

Reviewed commit: `10fc4b697c8e0e79be82068810e8d405c9971d9f`

- [README.md](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/README.md)
- [EcoPrint-RVM/requirements.txt](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-RVM/requirements.txt)
- [EcoPrint-RVM/new_ecoprint.py](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-RVM/new_ecoprint.py)
- [EcoPrint-RVM/gui.py](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-RVM/gui.py)
- [EcoPrint-RVM/toast.py](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-RVM/toast.py)
- [EcoPrint-RVM/heartbeat_sender.py](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-RVM/heartbeat_sender.py)
- [EcoPrint-WebApp/composer.json](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-WebApp/composer.json)
- [EcoPrint-WebApp/app/Config/Routes.php](https://github.com/jkabonita/EcoPrint-RVM-WebApp/blob/10fc4b697c8e0e79be82068810e8d405c9971d9f/EcoPrint-WebApp/app/Config/Routes.php)

### GRAMATECHA

Repository: [Gramatecha](https://github.com/jkabonita/Gramatecha)

Source details expanded: November 29, 2026.

Reviewed commit: `37b8861b63628631a9906445b03847806ff49d89`

- [composer.json](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/composer.json)
- [package.json](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/package.json)
- [app/Http/Controllers/QuizController.php](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/app/Http/Controllers/QuizController.php)
- [app/Http/Controllers/VideoStreamController.php](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/app/Http/Controllers/VideoStreamController.php)
- [app/Services/PptxReaderService.php](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/app/Services/PptxReaderService.php)
- [app/Services/PHPPresentationGenerator.php](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/app/Services/PHPPresentationGenerator.php)
- [app/Services/FileStorageService.php](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/app/Services/FileStorageService.php)
- [resources/js/components/PdfPageViewer.vue](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/resources/js/components/PdfPageViewer.vue)
- [resources/js/pages/Quizzes/Take.vue](https://github.com/jkabonita/Gramatecha/blob/37b8861b63628631a9906445b03847806ff49d89/resources/js/pages/Quizzes/Take.vue)

### MASROPLAN

Repository: [CSPC-CHS-Scheduling-System](https://github.com/jkabonita/CSPC-CHS-Scheduling-System)

Source details expanded: November 29, 2026.

Reviewed commit: `1d302ee53270220e7f82f81e29e9b92b4e7b89d2`

- [composer.json](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/composer.json)
- [app/Views/Template/Header.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Views/Template/Header.php)
- [app/Controllers/Coordinator/ClinicalScheduleController.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Controllers/Coordinator/ClinicalScheduleController.php)
- [app/Controllers/Instructors/SkillsRotationController.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Controllers/Instructors/SkillsRotationController.php)
- [app/Controllers/Coordinator/ReportsController.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Controllers/Coordinator/ReportsController.php)
- [app/Controllers/LoginController.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Controllers/LoginController.php)
- [app/Services/SmsService.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Services/SmsService.php)
- [app/Libraries/NotificationService.php](https://github.com/jkabonita/CSPC-CHS-Scheduling-System/blob/1d302ee53270220e7f82f81e29e9b92b4e7b89d2/app/Libraries/NotificationService.php)

### Buyo Leaf Classifier

Repository: [Buyo-Leaf-Classifier](https://github.com/jkabonita/Buyo-Leaf-Classifier)

Source details expanded: November 29, 2026.

Reviewed commit: `9b8719e52fbe0a919f5a6deacc017ceac54926f3`

- [requirements.txt](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/requirements.txt)
- [requirements_raspberry_pi.txt](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/requirements_raspberry_pi.txt)
- [laptop_client/laptop_client_gui.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/laptop_client/laptop_client_gui.py)
- [raspberry_pi_server/pi_server_gui.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/raspberry_pi_server/pi_server_gui.py)
- [gui.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/gui.py)
- [carousel_dashboard.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/carousel_dashboard.py)
- [train_convnext_optimized.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/train_convnext_optimized.py)
- [train_ensemble.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/train_ensemble.py)
- [evaluate.py](https://github.com/jkabonita/Buyo-Leaf-Classifier/blob/9b8719e52fbe0a919f5a6deacc017ceac54926f3/evaluate.py)

### Sangguniang Kabataan Management System

Repository: [Sangguniang-Kabataan-Management-System](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System)

Source details expanded: November 29, 2026.

Reviewed commit: `ca6cd9a89d286645a5d530e7a981442104490061`

- [composer.json](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/composer.json)
- [package.json](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/package.json)
- [app/Http/Controllers/Api/VisionOcrController.php](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/app/Http/Controllers/Api/VisionOcrController.php)
- [app/Services/IdValidationService.php](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/app/Services/IdValidationService.php)
- [config/id_validation.php](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/config/id_validation.php)
- [paddle-server/server.py](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/paddle-server/server.py)
- [paddle-server/requirements.txt](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/paddle-server/requirements.txt)
- [app/Services/GmailService.php](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/app/Services/GmailService.php)
- [public/js/event/calendar.js](https://github.com/jkabonita/Sangguniang-Kabataan-Management-System/blob/ca6cd9a89d286645a5d530e7a981442104490061/public/js/event/calendar.js)

### SSC Website

Repository: [SSC-Website-Vanilla](https://github.com/jkabonita/SSC-Website-Vanilla)

Source details expanded: November 29, 2026.

Reviewed commit: `f58ea3113f28e77c4ee3edde4411f97a2bf6bfed`

- [composer.json](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/composer.json)
- [package.json](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/package.json)
- [login.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/login.php)
- [includes/head.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/includes/head.php)
- [dashboard.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/dashboard.php)
- [pdfviewer.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/pdfviewer.php)
- [generate_report.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/generate_report.php)
- [attendance.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/attendance.php)
- [officers.php](https://github.com/jkabonita/SSC-Website-Vanilla/blob/f58ea3113f28e77c4ee3edde4411f97a2bf6bfed/officers.php)

### MTK Unlock Toolkit

Repository: [mtk-unlock-tool-version-2.0](https://github.com/jkabonita/mtk-unlock-tool-version-2.0)

Source details expanded: November 29, 2026.

Reviewed commit: `817593dca2bd17c133bae4cca05173806413f987`

- [requirements.txt](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/requirements.txt)
- [pyproject.toml](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/pyproject.toml)
- [mtk_gui](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/mtk_gui)
- [mtk](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/mtk)
- [stage2](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/stage2)
- [setup.py](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/setup.py)
- [LICENSE](https://github.com/jkabonita/mtk-unlock-tool-version-2.0/blob/817593dca2bd17c133bae4cca05173806413f987/LICENSE)

## Maintaining the site

Project data is currently embedded as `window.PORTFOLIO_PROJECTS` in all four HTML files. Keep these records synchronized when changing project facts. Card summaries, language rows, and tag chips are static HTML for readers without JavaScript; keep them consistent with the corresponding project record. The dialog groups languages separately from frameworks, styling, data, and tools.

When new repository code changes the stack, review the new source before updating these descriptions. No skill percentages or unverified proficiency scores are inferred.
