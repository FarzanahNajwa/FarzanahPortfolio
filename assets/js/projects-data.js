/* ==========================================================
   YOUR PROJECTS. To add one, copy a whole { ... } block,
   paste it after the last one, and change the text.
   Screenshots: put the image in assets/images/projects/ and
   list its path in "images". Leave links as '' if there are none.
   ========================================================== */
window.PROJECTS = [
  {
    id: 'booking',
    title: 'Construction & Renovation Booking System',
    kind: 'Final year project for M.Y.D Enterprise, 5 August to 13 November 2024',
    category: 'Web system',
    summary: 'A web and mobile system that replaces WhatsApp bookings and manual payment tracking for a construction and renovation business. I built the PHP and MySQL backend, the web frontend, the ToyyibPay payment integration and the Android app for staff.',
    problem: 'Customer bookings were handled through WhatsApp, payments were tracked by hand, and the business had no organised reports.',
    objectives: [
      'Let customers book services online.',
      'Give admin and staff one place to assign work and follow booking status.',
      'Record deposits and payments so they can be tracked.',
      'Produce monthly and annual business reports.'
    ],
    features: [
      'Online customer booking management',
      'Admin, Staff and Customer roles',
      'Staff assignment and booking status management',
      'Quotation generation',
      'Online deposit and full payments through the ToyyibPay gateway',
      'Customers can track their bookings',
      'Android app for staff to update site visit reports with photos',
      'Monthly and annual business reports',
      'Booking and payment tracking'
    ],
    tech: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'Bootstrap', 'ToyyibPay', 'Android Studio'],
    images: ['assets/images/projects/myd-home.jpg', 'assets/images/projects/myd-bookings.jpg'],
    github: '',
    demo: ''
  },
  {
    id: 'ict-portal',
    title: 'Web Portal Pengurusan Unit ICT',
    kind: 'Industrial training project for Pejabat Daerah dan Tanah Kulim',
    category: 'Web system',
    summary: 'A web-based ICT management portal built during industrial training so staff can report computer and system problems in an organised way.',
    problem: 'Reporting computer and system problems to the ICT unit needed to be easier and better organised.',
    objectives: [
      'Give staff a simple way to submit ICT complaints.',
      'Record hardware and software damage reports in one place.',
      'Let staff and the ICT unit follow the status of each complaint.'
    ],
    features: [
      'ICT complaint submission',
      'User information management',
      'Hardware and software damage reporting',
      'Complaint status monitoring',
      'Organised complaint records'
    ],
    tech: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    images: ['assets/images/projects/ict-home.jpg', 'assets/images/projects/ict-complaint.jpg', 'assets/images/projects/ict-password.jpg'],
    github: '',
    demo: ''
  }
];
