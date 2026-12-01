import React, { useMemo } from 'react';

// Official SVG logos mapped exclusively to the 7 approved technology categories:
// 1. Artificial Intelligence & Machine Learning (TensorFlow, PyTorch)
// 2. Generative AI, LLM & MLOps (Hugging Face)
// 3. Cloud Computing (AWS, Microsoft Azure, Google Cloud)
// 4. DevOps, Kubernetes & Platform Engineering (Docker, Kubernetes)
// 5. Data Engineering & Data Science (Snowflake, MongoDB)
// 6. Cybersecurity & Digital Transformation (Cloudflare)
// 7. SAP (SAP)
import tensorflowLogo from '../../assets/tech-logos/tensorflow.svg';
import pytorchLogo from '../../assets/tech-logos/pytorch.svg';
import huggingfaceLogo from '../../assets/tech-logos/huggingface.svg';
import awsLogo from '../../assets/tech-logos/aws.svg';
import azureLogo from '../../assets/tech-logos/microsoft-azure.svg';
import googleCloudLogo from '../../assets/tech-logos/google-cloud.svg';
import dockerLogo from '../../assets/tech-logos/docker.svg';
import kubernetesLogo from '../../assets/tech-logos/kubernetes.svg';
import snowflakeLogo from '../../assets/tech-logos/snowflake.svg';
import mongodbLogo from '../../assets/tech-logos/mongodb.svg';
import cloudflareLogo from '../../assets/tech-logos/cloudflare.svg';
import sapLogo from '../../assets/tech-logos/sap.svg';

const SUPPORTED_TECH_ITEMS = [
  {
    name: 'TensorFlow',
    category: 'Artificial Intelligence & Machine Learning',
    logo: tensorflowLogo,
  },
  {
    name: 'PyTorch',
    category: 'Artificial Intelligence & Machine Learning',
    logo: pytorchLogo,
  },
  {
    name: 'Hugging Face',
    category: 'Generative AI, LLM & MLOps',
    logo: huggingfaceLogo,
  },
  {
    name: 'Amazon Web Services',
    category: 'Cloud Computing',
    logo: awsLogo,
  },
  {
    name: 'Microsoft Azure',
    category: 'Cloud Computing',
    logo: azureLogo,
  },
  {
    name: 'Google Cloud',
    category: 'Cloud Computing',
    logo: googleCloudLogo,
  },
  {
    name: 'Docker',
    category: 'DevOps, Kubernetes & Platform Engineering',
    logo: dockerLogo,
  },
  {
    name: 'Kubernetes',
    category: 'DevOps, Kubernetes & Platform Engineering',
    logo: kubernetesLogo,
  },
  {
    name: 'Snowflake',
    category: 'Data Engineering & Data Science',
    logo: snowflakeLogo,
  },
  {
    name: 'MongoDB',
    category: 'Data Engineering & Data Science',
    logo: mongodbLogo,
  },
  {
    name: 'Cloudflare',
    category: 'Cybersecurity & Digital Transformation',
    logo: cloudflareLogo,
  },
  {
    name: 'SAP',
    category: 'SAP',
    logo: sapLogo,
  },
];

const TechStack = () => {
  // Duplicate the approved items for seamless continuous CSS marquee scroll
  const marqueeItems = useMemo(
    () => [...SUPPORTED_TECH_ITEMS, ...SUPPORTED_TECH_ITEMS],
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
          {marqueeItems.map((tech, index) => {
            const isPrimary = index < SUPPORTED_TECH_ITEMS.length;
            return (
              <div
                key={`${tech.name}-${index}`}
                className="TechStack-gridCard group"
                title={`${tech.name} — ${tech.category}`}
                aria-label={isPrimary ? tech.name : undefined}
                aria-hidden={!isPrimary ? 'true' : undefined}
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
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
