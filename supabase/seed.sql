-- Current content from the approved artifact. Run after schema.sql.
insert into public.profile (id,name,roles,hero_blurb,summary,open_to_text,email,phone,github_url,linkedin_url,website) values
(1,'Anvi Bansal',
 array['Backend engineer','Applied-ML researcher','DevOps intern','Cybersecurity enthusiast'],
 'Computer Science undergraduate at VIT Chennai building low-latency backends, applied-ML threat detection and zero-downtime DevOps pipelines.',
 'Computer Science undergraduate (CGPA 8.8/10) with strong fundamentals in Data Structures, Algorithms, Server Technology and Applied ML. Software R&D track record in low-latency REST APIs, intelligent streaming systems, CI/CD automation and performance-optimized backend infrastructure in Java, C/C++, Python, PostgreSQL and Linux. Passionate about tech innovation, clean executable code and scalable software.',
 'Open to internships & research collaborations',
 'anvibansal2006@gmail.com','+91-9430015266','https://github.com/AbWebDev29','https://linkedin.com/in/anvi-bansal','anvibansal.dev');

insert into public.courses (name,sort_order) values
('Data Structures & Algorithms',1),('Operating Systems',2),('Computer Networks',3),('Database Systems',4),('Concurrency & Synchronization',5),
('Object-Oriented Design',6),('Computer Architecture',7),('Theory of Computation',8),('Software Engineering',9),('Data Analysis',10);

insert into public.skill_groups (name,icon,skills,sort_order) values
('Languages','💬',array['Java','C/C++','Python','JavaScript','TypeScript','SQL','Bash/Shell'],1),
('Core CS & Algorithms','🧠',array['Data Structures','Dynamic Programming','Multithreading','OOP','Network Protocols','Distributed Systems'],2),
('Server Tech & Web','🛰️',array['FastAPI','Node.js','Next.js','Express.js','React.js','Tailwind CSS','REST APIs','Supabase','Vercel','Docker','CI/CD'],3),
('Cloud & Databases','☁️',array['Microsoft Azure','AWS','PostgreSQL','MongoDB','B-Tree Indexing','Linux/Shell','Git','Cisco Packet Tracer'],4),
('Developer & AI Tools','🤖',array['Cursor','Claude Code','GitHub Copilot','Postman','Figma'],5),
('Professional','🤝',array['Client Requirement Mapping','Stakeholder Alignment','Agile Workflow','Risk Mitigation'],6);

insert into public.timeline (kind,date_label,title,org,bullets,sort_order) values
('education','Jul 2024 – Jul 2028','B.Tech, Computer Science','Vellore Institute of Technology, Chennai',
 array['CGPA 8.8 / 10.0','Core: DSA, OS, Networks, DBMS, Concurrency, OOD, Architecture'],1),
('experience','May – Aug 2025','Software Engineering Apprentice','Oracle Academy · Remote',
 array['Java Foundations track: OO design patterns, polymorphic inheritance, exception handling','Data structure optimization and clean executable code principles'],1),
('experience','May – Jul 2026','DevOps Engineer Intern','IBM · Remote, Full-Time',
 array['Automated multi-stage CI/CD pipelines with Docker, GitHub Actions and Shell scripting','Optimized deployment workflows for zero-downtime releases and fewer manual steps'],2),
('experience','May – Jul 2026','Research Intern, Applied ML & Security','VIT Chennai · Remote, Part-Time',
 array['Owned a real-time ML threat detection engine (30D features, Random Forest, Levenshtein/Jaro-Winkler): 98% accuracy on zero-day attacks; manuscript submitted to IEEE Access','Manifest V3 payload analyzer + Flask REST API at sub-50ms latency'],3),
('leadership','Jul 2025 – Present','General Secretary','Tech Researchers Club, VIT Chennai',
 array['Promoted from Web Dev Team Member','Direct software R&D lifecycles and web platforms across student technical teams'],1),
('leadership','Sep 2025 – Present','Core Committee Member','Student Welfare Council, VIT Chennai',
 array['Coordinated logistics, itineraries and security for 8 artist groups across a 4-day cultural fest'],2);

insert into public.projects (name,date_label,stack,metric_value,metric_label,bullets,sort_order) values
('Mirra AI Companion','Feb – Jun 2026',array['Groq Cloud API','FastAPI','Google OAuth 2.0','Python'],'35%','lower latency',
 array['High-throughput streaming backend on Groq inference, 99.2% payload accuracy, 35% lower latency','Zero-trust OAuth 2.0 authentication endpoints'],1),
('Lead Track SaaS Platform','May 2026',array['Next.js','Supabase','TypeScript','PostgreSQL'],'<10ms','indexed queries',
 array['Async XLSX ingestion pipeline for datasets up to 50MB (+40% efficiency)','Custom B-Tree indexes + Row Level Security for sub-10ms O(log N) queries'],2),
('Study Coach AI Platform','Dec 2025 – Jan 2026',array['Microsoft Azure','React.js','Node.js','PDF Parser'],'200+','active students',
 array['Parses large syllabus PDFs into dynamic prep schedules for 200+ active students','Cloud-native deployment on Azure with 99% uptime'],3),
('Campboard','Jan – Jul 2025',array['MongoDB','Express.js','React.js','Node.js'],'<200ms','retrieval',
 array['Full-stack MERN campus bulletin board with secure auth and real-time resource sharing','Localized search-routing indices: sub-200ms retrieval'],4);

insert into public.certifications (title,issuer,description,icon,sort_order) values
('Cisco Networking Academy','Cisco','Network protocols, routing architectures, Packet Tracer simulation','🌐',1),
('Python Essentials 1','Cisco','Algorithm flow architecture and structured data parsing','🐍',2),
('Google UX Design Professional Certificate','Google','Human-centered interface strategy, wireframing, Figma prototyping','🎨',3),
('Solution Challenge, Certificate of Achievement','Google Developers Group','Certificate of Achievement, July 2025','🏆',4);
