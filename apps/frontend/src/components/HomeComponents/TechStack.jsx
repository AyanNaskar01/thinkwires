import React, { useMemo } from 'react';

// Relevant technology logos mapped exclusively to our 5 supported categories:
// AI & ML, Cloud Computing, DevOps & Platform Engineering, Data Engineering & Data Science, Cybersecurity & Digital Transformation
import nvidiaLogo from '../../assets/tech-logos/nvidia.svg';
import pythonLogo from '../../assets/tech-logos/python.svg';
import awsLogo from '../../assets/tech-logos/aws.svg';
import azureLogo from '../../assets/tech-logos/microsoft-azure.svg';
import googleCloudLogo from '../../assets/tech-logos/google-cloud.svg';
import kubernetesLogo from '../../assets/tech-logos/kubernetes.svg';
import dockerLogo from '../../assets/tech-logos/docker.svg';
import redhatLogo from '../../assets/tech-logos/redhat.svg';
import snowflakeLogo from '../../assets/tech-logos/snowflake.svg';
import mongodbLogo from '../../assets/tech-logos/mongodb.svg';
import ciscoLogo from '../../assets/tech-logos/cisco.svg';
import ibmLogo from '../../assets/tech-logos/ibm.svg';

const STATIC_TECH_STACK = [
  { name: 'NVIDIA', category: 'Artificial Intelligence & Machine Learning', logo: nvidiaLogo },
  { name: 'Python', category: 'Artificial Intelligence & Machine Learning', logo: pythonLogo },
  { name: 'Amazon Web Services', category: 'Cloud Computing', logo: awsLogo },
  { name: 'Microsoft Azure', category: 'Cloud Computing', logo: azureLogo },
  { name: 'Google Cloud', category: 'Cloud Computing', logo: googleCloudLogo },
  { name: 'Kubernetes', category: 'DevOps & Platform Engineering', logo: kubernetesLogo },
  { name: 'Docker', category: 'DevOps & Platform Engineering', logo: dockerLogo },
  { name: 'Red Hat', category: 'DevOps & Platform Engineering', logo: redhatLogo },
  { name: 'Snowflake', category: 'Data Engineering & Data Science', logo: snowflakeLogo },
  { name: 'MongoDB', category: 'Data Engineering & Data Science', logo: mongodbLogo },
  { name: 'Cisco', category: 'Cybersecurity & Digital Transformation', logo: ciscoLogo },
  { name: 'IBM', category: 'Cybersecurity & Digital Transformation', logo: ibmLogo },
];

const TechStack = () => {
  // Duplicate the static items for seamless continuous CSS marquee scroll
  const marqueeItems = useMemo(
    () => [...STATIC_TECH_STACK, ...STATIC_TECH_STACK],
    []
  );

  return (
    <section
      className="TechStack-techStackSection"
      aria-label="Technology We Support"
    >
      <div className="TechStack-techStackContainer">
        <div className="TechStack-sectionHeadingWrap">
          <h2 className="TechStack-sectionHeading">Technology We Support</h2>
        </div>
      </div>

      {/* Infinite Scrolling Marquee Carousel with Gradient Fade Masks */}
      <div className="TechStack-carouselWrapper TechStack-marqueeWrapper">
        <div className="TechStack-carouselTrack TechStack-marqueeTrack">
          {marqueeItems.map((tech, index) => (
            <div
              key={`${tech.name}-${index}`}
              className="TechStack-gridCard group"
              title={`${tech.name} — ${tech.category}`}
              aria-label={tech.name}
            >
              <div className="TechStack-logoContainer">
                <img
                  src={tech.logo}
                  alt={`${tech.name} logo`}
                  className="TechStack-logoImg"
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
