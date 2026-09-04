export const SAMPLE_CV_DATA = {
  fullName: "Nguyễn Duy Đăng Bảng",
  title: "FRESHER JAVA",
  phone: "0974684656",
  email: "candyeukoi10@gmail.com",
  dob: "14/12/2004",
  address: "Trần Phú, Nguyễn Trãi, Hà Đông, Hà Nội, Hà Nội",
  summary: "A passionate and motivated student majoring in Java backend programming. I aim to apply my technical skills and eagerness to learn in a real-world working environment, contributing to backend system development and gaining practical experience through internship opportunities.",
  skills: [
    { 
      category: "Core Skills", 
      items: ["Elasticsearch", "Git", "Java", "JUnit", "Mockito", "MongoDB", "RabbitMQ", "Redis", "Spring Boot"] 
    }
  ],
  experiences: [
    {
      id: 1,
      role: "Fresher Java",
      company: "RikkeiSoft",
      duration: "5/2025 – 5/2026",
      desc: "Contributed to a live production-grade Microservices system (Spring Boot, Redis, RabbitMQ, Elasticsearch, Nginx, MongoDB) serving thousands of end users. Investigated and resolved bugs across multiple services while maintaining backward compatibility. Improved existing features by refactoring for performance and testability, following team coding standards and Git workflow. Wrote unit tests (JUnit / Mockito) to improve coverage and prevent regression across service boundaries.",
      technologies: "Java, Spring Boot, Redis, RabbitMQ, Elasticsearch, Nginx, MongoDB, JUnit, Mockito, Git",
      totalDuration: "Duration: 1 year"
    }
  ],
  projects: [
    {
      id: 1,
      name: "Tech-Shop",
      link: "https://techshop.demo",
      duration: "04/2025 – 06/2025",
      desc: "TechShop is a full-featured e-commerce platform for technology products, built with Spring MVC. It supports multiple user roles with dedicated interfaces for customers, employees, and administrators. Key features include product browsing with advanced search and filters, secure online payments via PayOS, role-based access control, shopping cart persistence, order tracking, and product reviews. Admins can manage users, inventory, orders, and reviews. The responsive UI is developed with Bootstrap and JSP, and security is enforced using BCrypt and session management."
    }
  ],
  languages: [
    { name: "English", level: "Basic" }
  ],
  educations: [
    {
      id: 1,
      school: "Posts and Telecommunications Institute of Technology (PTIT)",
      major: "Information Technology",
      duration: "1/2026"
    }
  ]
};
