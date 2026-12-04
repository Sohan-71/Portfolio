import { CertificationsSection } from "@/components/sections/certifications";
import { ContactSection } from "@/components/sections/contact";
import { HeroSection } from "@/components/sections/hero";
import { ProfilesSection } from "@/components/sections/profiles";
import { ProjectsSection } from "@/components/sections/projects";
import { SkillsSection } from "@/components/sections/skills";
import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main id="main-content" className="relative">
      <HeroSection />
      <SkillsSection />
      <ProfilesSection />
      <ProjectsSection />
      <CertificationsSection />
      <ContactSection />
    </main>
  );
}
