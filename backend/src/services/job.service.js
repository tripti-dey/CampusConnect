const jobs = [
    {
        id: 101,
        title: "Java Developer",
        company: "Example Technologies",
        location: "Bengaluru",
        salary: "6-8 LPA",
        branches: ["CSE", "ECE", "IT"],
        minCgpa: 7,
        status: "ACTIVE"
    },
    {
        id: 102,
        title: "Embedded Systems Engineer",
        company: "Example Electronics",
        location: "Hyderabad",
        salary: "5-7 LPA",
        branches: ["ECE", "EE"],
        minCgpa: 7.5,
        status: "ACTIVE"
    },
    {
        id: 103,
        title: "Software Developer Intern",
        company: "Example Software",
        location: "Kolkata",
        salary: "20000/month",
        branches: ["CSE", "ECE", "IT", "EE", "ME", "CE"],
        minCgpa: 6.5,
        status: "ACTIVE"
    }
];

export function getAllJobs(filters = {}) {

    let result = [...jobs];

    if (filters.branch) {
        result = result.filter(job =>
            job.branches.includes(filters.branch.toUpperCase())
        );
    }

    if (filters.search) {
        const search = filters.search.toLowerCase();

        result = result.filter(job =>
            job.title.toLowerCase().includes(search) ||
            job.company.toLowerCase().includes(search)
        );
    }

    return result;
}

export function getJobById(id) {
    return jobs.find(job => job.id === Number(id)) || null;
}
