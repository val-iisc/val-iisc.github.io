/* GROUP PHOTOS, VENUE SCORECARD, TOPIC CLOUD, SPONSORS */
window.VAL = window.VAL || {};

/* Group photos - images/groups/ . startPhoto = which one shows first (0 = first in the list). */
VAL.startPhoto = 1;
VAL.groupPhotos = [
  {
    year: "2025",
    caption: "Harsh's Defense Day Party",
    date: "17 Jan 2025",
    image: "images/groups/group_2025.jpg",
    alt: "Vision and AI Lab members celebrating Harsh's PhD defense day party on 17 January 2025",
  },
  {
    year: "2024",
    caption: "VAL Group Photo at CDS, IISc",
    date: "28 Jun 2024",
    image: "images/groups/group_2024.jpg",
    alt: "Vision and AI Lab group photograph taken inside the lab at IISc on 28 June 2024",
  },
  {
    year: "2019",
    caption: "Teacher's Day Gathering",
    date: "5 Sep 2019",
    image: "images/groups/group_2019.jpg",
    alt: "Vision and AI Lab members gathered for Teacher's Day on 5 September 2019",
  },
  {
    year: "2018",
    caption: "Reddy's Farewell at 1947 Restaurant",
    date: "25 Oct 2018",
    image: "images/groups/group_2018.jpg",
    alt: "VAL team farewell lunch for Dr. Konda Reddy at 1947 Restaurant on 25 October 2018",
  },
  {
    year: "2014",
    caption: "VAL Members (Early Years)",
    date: "Aug 2014",
    image: "images/groups/group_2014.jpg",
    alt: "Vision and AI Lab members group photograph from August 2014",
  },
];

/* A* papers per venue */
VAL.scorecard = [
  { venue: "CVPR", count: 30 },
  { venue: "ECCV", count: 18 },
  { venue: "NeurIPS", count: 13 },
  { venue: "ICCV", count: 12 },
  { venue: "AAAI", count: 12 },
  { venue: "ACM MM", count: 8 },
  { venue: "ICML", count: 4 },
  { venue: "ICLR", count: 3 },
];

/* Topic cloud. size: 3 (small) to 10 (large). A click filters publications by venue, topic or query. */
VAL.cloud = [
  { text: "CVPR", size: 10, kind: "venue", label: "30 A* papers", venue: "CVPR" },
  { text: "3D Vision", size: 8, kind: "topic", label: "37 mentions", topic: "3D & Spatial Vision" },
  { text: "Diffusion Models", size: 7, kind: "topic", label: "9+ recent works", topic: "Generative & Diffusion" },
  { text: "ECCV", size: 8, kind: "venue", label: "18 A* papers", venue: "ECCV" },
  { text: "Video Understanding", size: 7, kind: "topic", label: "28 mentions", query: "video" },
  { text: "Adversarial Robustness", size: 6, kind: "topic", label: "24 mentions", topic: "Robustness & Fairness" },
  { text: "Domain Adaptation", size: 7, kind: "topic", label: "21 mentions", topic: "Domain Adaptation" },
  { text: "NeurIPS", size: 7, kind: "venue", label: "13 A* papers", venue: "NeurIPS" },
  { text: "Gaussian Splatting", size: 6, kind: "topic", label: "7 recent papers", query: "gaussian" },
  { text: "ICCV", size: 6, kind: "venue", label: "12 A* papers", venue: "ICCV" },
  { text: "Fairness & Debiasing", size: 6, kind: "topic", label: "11 mentions", topic: "Robustness & Fairness" },
  { text: "AAAI", size: 6, kind: "venue", label: "12 A* papers", venue: "AAAI" },
  { text: "Object Tracking", size: 5, kind: "topic", label: "19 mentions", query: "tracking" },
  { text: "Segmentation", size: 4, kind: "topic", label: "15 mentions", query: "segmentation" },
  { text: "Action Recognition", size: 4, kind: "topic", label: "16 mentions", query: "action" },
  { text: "Image Editing", size: 5, kind: "topic", label: "9 mentions", query: "editing" },
  { text: "ICML", size: 5, kind: "venue", label: "4 A* papers", venue: "ICML" },
  { text: "Dataset Distillation", size: 5, kind: "topic", label: "CVPR’26 Oral Finalist", query: "distillation" },
  { text: "Medical Imaging", size: 3, kind: "topic", label: "12 mentions", query: "brain" },
  { text: "Sketch Analysis", size: 3, kind: "topic", label: "8 mentions", query: "sketch" },
  { text: "Text-to-Image", size: 5, kind: "topic", label: "6+ papers", query: "text-to-image" },
  { text: "ICLR", size: 5, kind: "venue", label: "3 A* papers", venue: "ICLR" },
  { text: "ACM MM", size: 4, kind: "venue", label: "8 A* papers (2014–2022)", venue: "ACMMM" },
  { text: "Self-Supervised", size: 3, kind: "topic", label: "8 mentions", query: "adaptation" },
  { text: "Crowd Counting", size: 3, kind: "topic", label: "7 mentions (2016–2022)", query: "crowd" },
  { text: "GANs & StyleGAN", size: 3, kind: "topic", label: "8 mentions", query: "stylegan" },
  { text: "3DV", size: 4, kind: "venue", label: "3 papers", venue: "3DV" },
  { text: "Physics Reasoning", size: 4, kind: "topic", label: "CVPR’26 & NeurIPS’26", query: "physics" },
  { text: "WACV", size: 3, kind: "venue", label: "12 papers", venue: "WACV" },
  { text: "Long-Tailed", size: 3, kind: "topic", label: "3+ papers", query: "long-tailed" },
  { text: "Radiance Fields", size: 4, kind: "topic", label: "NeRF & GS", query: "radiance" },
  { text: "Vision Transformers", size: 3, kind: "topic", label: "4+ papers", query: "transformer" },
];

/* Sponsors - images/sponsors/ */
VAL.sponsors = [
  { name: "SERB India", logo: "images/sponsors/picture_1.png" },
  { name: "DST", logo: "images/sponsors/dst.jpg" },
  { name: "MeitY", logo: "images/sponsors/meity.png" },
  { name: "DRDO", logo: "images/sponsors/drdo.png" },
  { name: "ISRO", logo: "images/sponsors/isro.png" },
  { name: "Google", logo: "images/sponsors/google.png" },
  { name: "Adobe", logo: "images/sponsors/adobe_logo_1993.jpg" },
  { name: "Qualcomm", logo: "images/sponsors/qualcomm.png" },
  { name: "TCS Research", logo: "images/sponsors/tcs_res.jpg" },
  { name: "Valeo", logo: "images/sponsors/valeo.png" },
  { name: "GE", logo: "images/sponsors/ge.png" },
  { name: "Boeing", logo: "images/sponsors/boeing.png" },
  { name: "LG", logo: "images/sponsors/lg.png" },
  { name: "Toshiba", logo: "images/sponsors/toshiba.png" },
  { name: "Wipro", logo: "images/sponsors/wipro.png" },
  { name: "Ittiam", logo: "images/sponsors/ittiam.png" },
  { name: "Fujitsu", logo: "images/sponsors/fujitsu.png" },
  { name: "Capital One", logo: "images/sponsors/capital_one_logo.jpg" },
  { name: "Meesho", logo: "images/sponsors/meesho_logo.png" },
  { name: "Apple", logo: "images/sponsors/apple.svg" },
];
