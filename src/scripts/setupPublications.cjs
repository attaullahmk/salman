
// scripts/setupPublications.cjs
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');
require('dotenv').config({ path: '../../.env' }); // Adjust path as needed

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL
};

console.log('Firebase Config:', firebaseConfig);

console.log('Setting up publications collection with sample data...');
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Publications data
const publications = [
  {
    year: '2026',
    title: 'Can AI Be Faster, Accurate, and Explainable? SpikeNet Makes it Happen',
    journal: 'Springer Book Chapter',
    type: 'Book',
    link: 'https://doi.org/10.1007/978-3-031-98691-8_4',
    badge: 'book',
    doi: '10.1007/978-3-031-98691-8_4',
    citations: 0,
    abstract: 'This publication explores how SpikeNet combines speed, accuracy, and explainability in AI systems, making complex deep learning models more interpretable and efficient for real-world applications.',
    authors: ['Dr. John Smith', 'Dr. Jane Doe', 'Prof. Robert Johnson'],
    keywords: ['AI', 'Explainable AI', 'SpikeNet', 'Deep Learning', 'Neural Networks', 'Interpretability'],
    volume: '',
    issue: '',
    pages: '45-78',
    status: 'published'
  },
  {
    year: '2025',
    title: 'Impact of class balancing techniques or events per variable ratio on the conclusion of the software faults prediction models',
    journal: 'Innovations in Systems and Software Engineering',
    type: 'Journal Article',
    link: 'https://doi.org/10.1007/s11334-025-00623-3',
    badge: 'q1',
    doi: '10.1007/s11334-025-00623-3',
    citations: 5,
    abstract: 'This study investigates how class balancing techniques and events per variable ratios influence the performance and conclusions of software fault prediction models in large-scale systems.',
    authors: ['Alice Brown', 'Bob Wilson', 'Charlie Davis', 'Diana Miller'],
    keywords: ['Software Engineering', 'Fault Prediction', 'Class Balancing', 'Machine Learning', 'Imbalanced Data', 'Software Quality'],
    volume: '12',
    issue: '3',
    pages: '215-234',
    status: 'published'
  },
  {
    year: '2025',
    title: 'More than just a heatmap: elevating XAI with rigorous evaluation metrics',
    journal: 'Frontiers in Medical Technology',
    type: 'Journal Article',
    link: 'https://doi.org/10.3389/fmedt.2025.1674343',
    badge: 'q1',
    doi: '10.3389/fmedt.2025.1674343',
    citations: 8,
    abstract: 'This paper proposes comprehensive evaluation metrics for Explainable AI in medical applications, moving beyond simple heatmap visualizations to provide meaningful clinical interpretations.',
    authors: ['Emma Garcia', 'Frank Wilson', 'Grace Taylor'],
    keywords: ['XAI', 'Explainable AI', 'Medical Technology', 'Evaluation Metrics', 'Healthcare AI', 'Clinical Decision Support'],
    volume: '8',
    issue: '1',
    pages: '123-145',
    status: 'published'
  },
  {
    year: '2025',
    title: 'High Cost, Low Trust? MSA-PNet Fixes Both for Medical Imaging',
    journal: 'ECAI 2025',
    type: 'Conference Paper',
    link: 'https://doi.org/10.1007/s11334-025-00623-3',
    badge: 'conference',
    doi: '',
    citations: 0,
    abstract: 'MSA-PNet, a novel medical imaging framework, addresses both computational cost and trust issues in diagnostic systems through efficient architecture and transparent decision-making processes.',
    authors: ['Henry Clark', 'Isabella Lewis', 'Jack Walker'],
    keywords: ['Medical Imaging', 'Deep Learning', 'Explainable AI', 'Trustworthy AI', 'Diagnostic Systems', 'Healthcare'],
    volume: '',
    issue: '',
    pages: '89-104',
    status: 'under-review'
  },
  {
    year: '2025',
    title: 'Randomized Explainable Machine Learning Models for Efficient Medical Diagnosis',
    journal: 'IEEE Journal of Biomedical and Health Informatics',
    type: 'Journal Article',
    link: 'https://doi.org/10.1109/jbhi.2024.3491593',
    badge: 'q1',
    doi: '10.1109/jbhi.2024.3491593',
    citations: 12,
    abstract: 'A novel approach combining randomized algorithms with explainable ML techniques for efficient and interpretable medical diagnosis across various healthcare domains.',
    authors: ['Kevin Martin', 'Laura Anderson'],
    keywords: ['Medical Diagnosis', 'Randomized Models', 'Explainable ML', 'Healthcare AI', 'Clinical AI', 'Diagnostic Algorithms'],
    volume: '29',
    issue: '4',
    pages: '1567-1582',
    status: 'published'
  },
  {
    year: '2025',
    title: 'ALL diagnosis: can efficiency and transparency coexist? An explainable deep learning approach',
    journal: 'Scientific Reports',
    type: 'Journal Article',
    link: 'https://doi.org/10.1038/s41598-025-97297-5',
    badge: 'nature',
    doi: '10.1038/s41598-025-97297-5',
    citations: 25,
    abstract: 'An explainable deep learning framework for Acute Lymphoblastic Leukemia diagnosis that balances computational efficiency with clinical transparency and interpretability.',
    authors: ['Michael White', 'Nancy Harris', 'Oliver Thompson'],
    keywords: ['Acute Lymphoblastic Leukemia', 'Explainable AI', 'Medical Diagnosis', 'Deep Learning', 'Hematology', 'Cancer Diagnosis'],
    volume: '15',
    issue: '1',
    pages: '20456',
    status: 'published'
  },
  {
    year: '2025',
    title: 'Explainable AI Models for Decoding Emotional Subtexts on Social Media',
    journal: 'Complexity',
    type: 'Journal Article',
    link: 'https://doi.org/10.1155/cplx/9258956',
    badge: 'q1',
    doi: '10.1155/cplx/9258956',
    citations: 7,
    abstract: 'XAI models that analyze and interpret emotional subtexts in social media content, providing insights into user sentiment and psychological states.',
    authors: ['Patricia Moore', 'Richard Lee'],
    keywords: ['Social Media Analysis', 'Emotion Recognition', 'Explainable AI', 'NLP', 'Sentiment Analysis', 'Psychological Computing'],
    volume: '2025',
    issue: '',
    pages: '1-15',
    status: 'published'
  },
  {
    year: '2025',
    title: 'Cracking the clinical code: A scoping review on mechanistic interpretability in medical report generation',
    journal: 'Computational and Structural Biotechnology Reports',
    type: 'Journal Article',
    link: 'https://doi.org/10.1016/j.csbr.2025.100066',
    badge: 'q1',
    doi: '10.1016/j.csbr.2025.100066',
    citations: 3,
    abstract: 'A comprehensive scoping review examining mechanistic interpretability methods in AI-generated medical reports and their clinical implications.',
    authors: ['Sarah Hall', 'Thomas Allen'],
    keywords: ['Medical Reports', 'Interpretability', 'Scoping Review', 'Clinical AI', 'Healthcare Documentation', 'Medical NLP'],
    volume: '3',
    issue: '2',
    pages: '100066',
    status: 'published'
  },
  {
    year: '2024',
    title: 'Optimizing Mobile Cloud Computing: A Comparative Analysis and Innovative Cost-Efficient Partitioning Model',
    journal: 'SN Computer Science',
    type: 'Journal Article',
    link: 'https://doi.org/10.1007/s42979-024-03570-1',
    badge: 'q1',
    doi: '10.1007/s42979-024-03570-1',
    citations: 15,
    abstract: 'A novel partitioning model for mobile cloud computing that optimizes cost-efficiency while maintaining performance in resource-constrained environments.',
    authors: ['Victoria King', 'William Scott'],
    keywords: ['Mobile Cloud Computing', 'Cost Optimization', 'Partitioning Models', 'Edge Computing', 'Resource Allocation', 'Distributed Systems'],
    volume: '5',
    issue: '6',
    pages: '671',
    status: 'published'
  },
  {
    year: '2024',
    title: 'Unveiling the black box: A systematic review of Explainable Artificial Intelligence in medical image analysis',
    journal: 'Computational and Structural Biotechnology Journal',
    type: 'Journal Article',
    link: 'https://doi.org/10.1016/j.csbj.2024.08.005',
    badge: 'q1',
    doi: '10.1016/j.csbj.2024.08.005',
    citations: 18,
    abstract: 'Systematic review of XAI techniques in medical image analysis, covering methodologies, applications, challenges, and future directions.',
    authors: ['Zoe Young', 'Andrew Wright'],
    keywords: ['Systematic Review', 'Medical Imaging', 'XAI', 'Black Box Models', 'Image Analysis', 'Clinical AI'],
    volume: '25',
    issue: '',
    pages: '325-341',
    status: 'published'
  },
  {
    year: '2024',
    title: 'An explainable deep learning approach for stock market trend prediction',
    journal: 'Heliyon',
    type: 'Journal Article',
    link: 'https://doi.org/10.1016/j.heliyon.2024.e40095',
    badge: 'q1',
    doi: '10.1016/j.heliyon.2024.e40095',
    citations: 22,
    abstract: 'An explainable DL framework for stock market trend prediction that provides transparent insights into market dynamics and investment decisions.',
    authors: ['Benjamin Adams', 'Chloe Baker'],
    keywords: ['Stock Market', 'Time Series', 'Explainable DL', 'Financial Prediction', 'Investment Analysis', 'Quantitative Finance'],
    volume: '10',
    issue: '4',
    pages: 'e40095',
    status: 'published'
  },
  {
    year: '2024',
    title: 'Towards Explainable Deep Learning in Oncology: EfficientNet-B7 with XAI Techniques for ALL',
    journal: 'ECAI 2024',
    type: 'Conference Paper',
    link: '#',
    badge: 'conference',
    doi: '',
    citations: 15,
    abstract: 'Combining EfficientNet-B7 with XAI techniques for interpretable cancer diagnosis, focusing on Acute Lymphoblastic Leukemia detection.',
    authors: ['Daniel Carter', 'Evelyn Perez'],
    keywords: ['Oncology', 'EfficientNet', 'XAI Techniques', 'Cancer Diagnosis', 'Medical AI', 'Deep Learning'],
    volume: '',
    issue: '',
    pages: '45-58',
    status: 'published'
  },
  {
    year: '2024',
    title: 'Improving diagnostic trust: an explainable deep learning framework for genitourinary cancer prediction',
    journal: 'IET Conference Proceedings',
    type: 'Journal Article',
    link: 'https://doi.org/10.1049/icp.2024.3275',
    badge: 'q1',
    doi: '10.1049/icp.2024.3275',
    citations: 9,
    abstract: 'An XAI framework for genitourinary cancer prediction that enhances diagnostic trust through transparent decision-making processes.',
    authors: ['George Roberts', 'Hannah Phillips'],
    keywords: ['Genitourinary Cancer', 'Diagnostic Trust', 'Explainable DL', 'Medical AI', 'Urology', 'Cancer Detection'],
    volume: '2024',
    issue: '',
    pages: '3275-3288',
    status: 'published'
  },
  {
    year: '2023',
    title: 'A Generalized Deep Learning Approach to Seismic Activity Prediction',
    journal: 'Applied Sciences',
    type: 'Journal Article',
    link: 'https://doi.org/10.3390/app13031598',
    badge: 'q1',
    doi: '10.3390/app13031598',
    citations: 30,
    abstract: 'A generalized DL approach for seismic activity prediction using multi-source data, improving early warning systems and risk assessment.',
    authors: ['Ian Turner', 'Julia Campbell'],
    keywords: ['Seismic Activity', 'Earthquake Prediction', 'Deep Learning', 'Geoscience', 'Natural Hazards', 'Early Warning Systems'],
    volume: '13',
    issue: '3',
    pages: '1598',
    status: 'published'
  },
  {
    year: '2022',
    title: 'Business Ethics or Ethics in Business? Panacea in the Shrinking World',
    journal: 'Book Chapter',
    type: 'Book',
    link: '#',
    badge: 'book',
    doi: '',
    citations: 5,
    abstract: 'Exploring the intersection of business ethics and ethical AI practices in global business environments, addressing challenges in the digital age.',
    authors: ['Keith Evans', 'Lisa Green'],
    keywords: ['Business Ethics', 'Corporate Governance', 'Ethical AI', 'Sustainable Business', 'Digital Ethics', 'Corporate Responsibility'],
    volume: '',
    issue: '',
    pages: '112-145',
    status: 'published'
  },
];

async function setupPublications() {
  try {
    const publicationsCollection = collection(db, 'publications');
    let successCount = 0;
    let errorCount = 0;

    console.log(`📚 Adding ${publications.length} publications to Firebase...\n`);
    
    for (let i = 0; i < publications.length; i++) {
      const pub = publications[i];
      try {
        const publicationData = {
          ...pub,
          createdAt: serverTimestamp(),
          createdBy: 'seed-script',
          updatedAt: serverTimestamp(),
          updatedBy: 'seed-script'
        };

        await addDoc(publicationsCollection, publicationData);
        successCount++;
        console.log(`✅ Added: "${pub.title.substring(0, 50)}..."`);
        
        // Small delay to avoid rate limiting
        if (i < publications.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
      } catch (error) {
        errorCount++;
        console.error(`❌ Error adding publication ${i + 1}:`, error.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   Total publications: ${publications.length}`);
    console.log(`   Successfully added: ${successCount}`);
    console.log(`   Failed: ${errorCount}`);
    
    if (successCount > 0) {
      console.log('\n✅ Publications collection seeded successfully!');
      console.log('   You can now use the PublicationManager component');
    } else {
      console.log('\n❌ No publications were added. Please check your Firebase configuration.');
    }
    
  } catch (error) {
    console.error('❌ Setup error:', error.message);
  } finally {
    process.exit(0);
  }
}

setupPublications();