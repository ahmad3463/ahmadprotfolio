-- Optional starter content. No admin is seeded: create it with
--   php backend/database/create_admin.php   (added in the next phase)
USE portfolio_cms;

INSERT INTO categories (name, slug, display_order) VALUES
 ('Full-Stack Applications','full-stack-applications',1),
 ('Backend Development','backend-development',2),
 ('Frontend Development','frontend-development',3),
 ('Management Systems','management-systems',4),
 ('API Development','api-development',5);

INSERT INTO skill_categories (name, display_order) VALUES
 ('Frontend Development',1),('Backend Development',2),('Databases',3),
 ('Tools and Technologies',4),('Other Technical Skills',5);

-- Proficiency left NULL on purpose: set honest levels in the admin panel.
INSERT INTO technologies (name, slug, skill_category_id, display_order) VALUES
 ('HTML5','html5',1,1),('CSS3','css3',1,2),('JavaScript','javascript',1,3),
 ('React.js','react',1,4),('Bootstrap','bootstrap',1,5),('Tailwind CSS','tailwind-css',1,6),
 ('PHP','php',2,1),('PHP PDO','php-pdo',2,2),('REST APIs','rest-apis',2,3),
 ('SQL Server','sql-server',3,1),('MySQL','mysql',3,2),
 ('Git and GitHub','git-github',4,1),('Linux','linux',4,2);

INSERT INTO skills (skill_category_id, name, proficiency, display_order) VALUES
 (3,'Database Design','working',3),(3,'SQL','working',4),
 (5,'API Integration','working',1),(5,'Web Application Development','working',2),
 (5,'Responsive UI Development','working',3);

INSERT INTO experiences (job_title, company, start_date, is_current, description, responsibilities, display_order) VALUES
 ('IT / Software Developer','Peshawar Model Educational Network (PMEN)','2025-05-01',1,
  'Developing and maintaining web-based software for organizational operations.',
  JSON_ARRAY('Developing web-based management applications',
             'Building backend functionality and APIs',
             'Working with relational databases',
             'Developing administrative systems',
             'Improving existing application functionality',
             'Supporting real-world software operations'),1);

INSERT INTO services (title, description, icon, display_order) VALUES
 ('Full-Stack Web Development','End-to-end web applications, from database to interface.','Layers',1),
 ('PHP Backend Development','Clean, secure PHP backends built on PDO.','Server',2),
 ('React.js Frontend Development','Responsive, maintainable React interfaces.','Code2',3),
 ('REST API Development','Well-structured JSON APIs with validation and auth.','Plug',4),
 ('Database Design and Optimization','Normalized schemas and efficient queries.','Database',5),
 ('Admin Dashboard Development','Dashboards that let teams manage their own data.','LayoutDashboard',6),
 ('Business Management Systems','Custom systems for real organizational workflows.','Briefcase',7),
 ('Website Improvements and Bug Fixing','Fixing and improving existing websites and apps.','Wrench',8);

INSERT INTO website_settings (setting_key, setting_value, setting_group) VALUES
 ('site_title','Muhammad Ahmad | Full-Stack Web Developer','general'),
 ('site_description','Full-stack developer building modern web applications and business management systems.','seo'),
 ('owner_name','Muhammad Ahmad','general'),
 ('professional_title','Full-Stack Web Developer','general'),
 ('hero_intro','I build modern, scalable web applications and business management systems that solve real-world problems. From backend architecture and APIs to responsive frontend experiences, I turn ideas into functional digital products.','home'),
 ('location','Peshawar, Pakistan','contact'),
 ('website_url','https://ahmadkhan.tech','general'),
 ('contact_email','','contact'),
 ('phone','','contact'),
 ('github_url','','social'),('linkedin_url','','social'),('upwork_url','','social'),
 ('availability_status','available','general'),
 ('availability_text','Available for freelance projects','general'),
 ('default_theme','dark','general'),
 ('profile_image','','media'),('logo','','media'),('favicon','','media'),('cv_file','','media'),
 ('about_intro','','about'),('about_bio','','about'),('about_summary','','about'),
 ('about_approach','','about'),('about_interests','','about');
