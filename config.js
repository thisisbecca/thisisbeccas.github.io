// ✿ This is the only file you need to edit to make the site yours.
window.SITE = {
  name: "Becca",
  github: "",                 // your GitHub username, e.g. "octocat". Your public repos then show up by themselves.
  role: "Student",
  intro: "I build things.",
  about: "I'm studying Computer Science @ University of Bath.",
  email: "rhumphries114@hotmail.com",
  linkedin: "https://www.linkedin.com/in/beccahumphries/",               // full link, or leave empty to hide it

  // Skills, grouped by how well you know them (more honest than percentage bars)
  skills: {
    "Comfortable with": ["Python", "SQLite"],
    "Learning now": ["Haskell", "React"]
  },

  // Repo names to show first, and repo names to leave out
  featured: [],
  hide: [],

  // Shown only while "github" above is empty (or GitHub can't be reached)
  examples: [
    { name: "study-planner", description: "A planner that splits deadlines into daily tasks.", tags: ["JavaScript", "CSS"], code: "", demo: "" },
    { name: "recipe-finder", description: "Search recipes by the ingredients already in your kitchen.", tags: ["React", "JavaScript"], code: "", demo: "" },
    { name: "weather-cli", description: "A command line forecast with tidy, coloured output.", tags: ["Python"], code: "", demo: "" },
    { name: "library-db", description: "Database design and queries for a small lending library.", tags: ["SQL", "Python"], code: "", demo: "" }
  ]
};
