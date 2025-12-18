package com.careeradvice.backend.config;

import com.careeradvice.backend.model.entity.Job;
import com.careeradvice.backend.model.entity.Mentor;
import com.careeradvice.backend.repository.JobRepository;
import com.careeradvice.backend.repository.MentorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final JobRepository jobRepository;
    private final MentorRepository mentorRepository;

    @Override
    public void run(String... args) {
        if (jobRepository.count() == 0) {
            seedJobs();
        }
        if (mentorRepository.count() == 0) {
            seedMentors();
        }
    }

    private void seedJobs() {
        // Sample Jobs
        Job job1 = new Job();
        job1.setTitle("Software Engineer - Backend");
        job1.setCompany("Tech Corp");
        job1.setLocation("Bangalore");
        job1.setJobType("Full-time");
        job1.setExperienceRequired("0-2 years");
        job1.setSkillsRequired(new String[]{"Java", "Spring Boot", "MySQL", "REST API"});
        job1.setSalaryRange("₹8-12 LPA");
        job1.setDescription("We are looking for a passionate Backend Developer to join our team. You will work on building scalable APIs and microservices.");
        job1.setApplyUrl("https://techcorp.com/careers");
        job1.setIsActive(true);

        Job job2 = new Job();
        job2.setTitle("Frontend Developer Intern");
        job2.setCompany("StartupX");
        job2.setLocation("Remote");
        job2.setJobType("Internship");
        job2.setExperienceRequired("0 years");
        job2.setSkillsRequired(new String[]{"React", "JavaScript", "HTML", "CSS", "Tailwind"});
        job2.setSalaryRange("₹15,000/month");
        job2.setDescription("Join our dynamic team as a Frontend Developer Intern. Learn modern web development practices.");
        job2.setApplyUrl("https://startupx.com/internships");
        job2.setIsActive(true);

        Job job3 = new Job();
        job3.setTitle("Data Scientist");
        job3.setCompany("AI Labs");
        job3.setLocation("Hyderabad");
        job3.setJobType("Full-time");
        job3.setExperienceRequired("2-4 years");
        job3.setSkillsRequired(new String[]{"Python", "Machine Learning", "TensorFlow", "SQL", "Statistics"});
        job3.setSalaryRange("₹15-25 LPA");
        job3.setDescription("Work on cutting-edge AI/ML projects. Build and deploy machine learning models at scale.");
        job3.setApplyUrl("https://ailabs.com/careers");
        job3.setIsActive(true);

        Job job4 = new Job();
        job4.setTitle("Full Stack Developer");
        job4.setCompany("Digital Solutions");
        job4.setLocation("Pune");
        job4.setJobType("Full-time");
        job4.setExperienceRequired("1-3 years");
        job4.setSkillsRequired(new String[]{"React", "Node.js", "MongoDB", "Express", "TypeScript"});
        job4.setSalaryRange("₹10-18 LPA");
        job4.setDescription("Build end-to-end web applications using MERN stack. Work with cross-functional teams.");
        job4.setApplyUrl("https://digitalsolutions.com/jobs");
        job4.setIsActive(true);

        Job job5 = new Job();
        job5.setTitle("UI/UX Design Intern");
        job5.setCompany("Creative Agency");
        job5.setLocation("Mumbai");
        job5.setJobType("Internship");
        job5.setExperienceRequired("0 years");
        job5.setSkillsRequired(new String[]{"Figma", "Adobe XD", "Prototyping", "User Research"});
        job5.setSalaryRange("₹12,000/month");
        job5.setDescription("Create beautiful and intuitive user interfaces. Learn from experienced designers.");
        job5.setApplyUrl("https://creativeagency.com/careers");
        job5.setIsActive(true);

        jobRepository.save(job1);
        jobRepository.save(job2);
        jobRepository.save(job3);
        jobRepository.save(job4);
        jobRepository.save(job5);

        System.out.println("✅ Sample jobs seeded successfully!");
    }

    private void seedMentors() {
        Mentor mentor1 = new Mentor();
        mentor1.setName("Dr. Priya Sharma");
        mentor1.setEmail("priya.sharma@mentor.com");
        mentor1.setDesignation("Senior Software Architect");
        mentor1.setCompany("Google India");
        mentor1.setYearsOfExperience(12);
        mentor1.setExpertiseAreas("Software Engineering,System Design,Cloud Architecture,Microservices");
        mentor1.setBio("Passionate about helping aspiring engineers build scalable systems. 12+ years at top tech companies.");
        mentor1.setLinkedinUrl("https://linkedin.com/in/priya-sharma");
        mentor1.setHourlyRate("Free");
        mentor1.setAvailability("Weekends");
        mentor1.setRating(4.8);
        mentor1.setIsAvailable(true);

        Mentor mentor2 = new Mentor();
        mentor2.setName("Rahul Verma");
        mentor2.setEmail("rahul.verma@mentor.com");
        mentor2.setDesignation("Data Science Lead");
        mentor2.setCompany("Amazon");
        mentor2.setYearsOfExperience(10);
        mentor2.setExpertiseAreas("Machine Learning,Data Science,AI,Python,Statistics");
        mentor2.setBio("ML enthusiast helping students transition into data science careers. Former researcher at IIT.");
        mentor2.setLinkedinUrl("https://linkedin.com/in/rahul-verma");
        mentor2.setHourlyRate("₹500/session");
        mentor2.setAvailability("Weekday Evenings");
        mentor2.setRating(4.9);
        mentor2.setIsAvailable(true);

        Mentor mentor3 = new Mentor();
        mentor3.setName("Ananya Reddy");
        mentor3.setEmail("ananya.reddy@mentor.com");
        mentor3.setDesignation("Product Manager");
        mentor3.setCompany("Microsoft");
        mentor3.setYearsOfExperience(8);
        mentor3.setExpertiseAreas("Product Management,UX Design,Business Strategy,Agile");
        mentor3.setBio("Helping aspiring PMs break into tech. Previously at Flipkart and Swiggy.");
        mentor3.setLinkedinUrl("https://linkedin.com/in/ananya-reddy");
        mentor3.setHourlyRate("Free");
        mentor3.setAvailability("Weekends");
        mentor3.setRating(4.7);
        mentor3.setIsAvailable(true);

        Mentor mentor4 = new Mentor();
        mentor4.setName("Vikram Singh");
        mentor4.setEmail("vikram.singh@mentor.com");
        mentor4.setDesignation("Full Stack Developer");
        mentor4.setCompany("Infosys");
        mentor4.setYearsOfExperience(6);
        mentor4.setExpertiseAreas("React,Node.js,JavaScript,MongoDB,Full Stack Development");
        mentor4.setBio("Passionate about modern web development. Mentor to 50+ students who landed jobs.");
        mentor4.setLinkedinUrl("https://linkedin.com/in/vikram-singh");
        mentor4.setHourlyRate("₹300/session");
        mentor4.setAvailability("Weekday Evenings");
        mentor4.setRating(4.6);
        mentor4.setIsAvailable(true);

        Mentor mentor5 = new Mentor();
        mentor5.setName("Sneha Patel");
        mentor5.setEmail("sneha.patel@mentor.com");
        mentor5.setDesignation("DevOps Engineer");
        mentor5.setCompany("TCS");
        mentor5.setYearsOfExperience(7);
        mentor5.setExpertiseAreas("DevOps,Docker,Kubernetes,CI/CD,AWS,Cloud Computing");
        mentor5.setBio("DevOps expert helping students understand cloud infrastructure and deployment.");
        mentor5.setLinkedinUrl("https://linkedin.com/in/sneha-patel");
        mentor5.setHourlyRate("Free");
        mentor5.setAvailability("Flexible");
        mentor5.setRating(4.5);
        mentor5.setIsAvailable(true);

        mentorRepository.save(mentor1);
        mentorRepository.save(mentor2);
        mentorRepository.save(mentor3);
        mentorRepository.save(mentor4);
        mentorRepository.save(mentor5);

        System.out.println("✅ Sample mentors seeded successfully!");
    }
}

