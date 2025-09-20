"use client";

import { useState } from "react";
import {
  Award,
  Edit,
  FileText,
  GraduationCap,
  Plus,
  Trash2,
  User,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Candidate {
  id: string;
  name: string;
  email: string;
  position: string;
  electionId: string;
  electionTitle: string;
  year: string;
  major: string;
  gpa?: number;
  platform: string;
  experience: string[];
  status: "pending" | "approved" | "rejected";
  submittedDate: string;
  image?: string;
}

interface Election {
  id: string;
  title: string;
  positions: string[];
  status: "draft" | "active" | "completed" | "scheduled";
}

const mockElections: Election[] = [
  {
    id: "1",
    title: "Student Government Elections 2024",
    positions: ["President", "Vice President", "Secretary"],
    status: "active",
  },
  {
    id: "3",
    title: "Spring Festival Committee",
    positions: ["Committee Chair", "Event Coordinator"],
    status: "scheduled",
  },
];

const mockCandidates: Candidate[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@university.edu",
    position: "President",
    electionId: "1",
    electionTitle: "Student Government Elections 2024",
    year: "Junior",
    major: "Political Science",
    gpa: 3.8,
    platform:
      "Focused on improving campus sustainability, expanding mental health resources, and increasing student involvement in university decisions. I believe in transparent governance and regular communication with the student body.",
    experience: [
      "Student Senate Member",
      "Environmental Club President",
      "Peer Mentor Program",
    ],
    status: "approved",
    submittedDate: "2024-02-15",
    image: "/professional-student-portrait.png",
  },
  {
    id: "2",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@university.edu",
    position: "Vice President",
    electionId: "1",
    electionTitle: "Student Government Elections 2024",
    year: "Sophomore",
    major: "Communications",
    gpa: 3.7,
    platform:
      "Dedicated to improving campus diversity initiatives, expanding study abroad programs, and enhancing student media. I want to ensure every student's voice is heard and represented.",
    experience: [
      "Student Newspaper Editor",
      "Diversity Committee Member",
      "Study Abroad Ambassador",
    ],
    status: "pending",
    submittedDate: "2024-02-20",
    image: "/professional-student-portrait.png",
  },
  {
    id: "3",
    name: "Marcus Thompson",
    email: "marcus.thompson@university.edu",
    position: "Committee Chair",
    electionId: "3",
    electionTitle: "Spring Festival Committee",
    year: "Senior",
    major: "Event Management",
    gpa: 3.6,
    platform:
      "Experienced in large-scale event planning with a vision for creating memorable and inclusive campus celebrations. I want to make this the best Spring Festival yet.",
    experience: [
      "Event Planning Intern",
      "Campus Activities Board",
      "Volunteer Coordinator",
    ],
    status: "approved",
    submittedDate: "2024-02-18",
  },
];

export default function CandidateManagement() {
  const [candidates, setCandidates] = useState<Candidate[]>(mockCandidates);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedElection, setSelectedElection] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [newCandidate, setNewCandidate] = useState({
    name: "",
    email: "",
    position: "",
    electionId: "",
    year: "",
    major: "",
    gpa: "",
    platform: "",
    experience: "",
  });

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesElection =
      selectedElection === "all" || candidate.electionId === selectedElection;
    const matchesStatus =
      statusFilter === "all" || candidate.status === statusFilter;
    return matchesElection && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleCreateCandidate = () => {
    const selectedElectionData = mockElections.find(
      (e) => e.id === newCandidate.electionId
    );
    if (!selectedElectionData) return;

    const candidate: Candidate = {
      id: Date.now().toString(),
      name: newCandidate.name,
      email: newCandidate.email,
      position: newCandidate.position,
      electionId: newCandidate.electionId,
      electionTitle: selectedElectionData.title,
      year: newCandidate.year,
      major: newCandidate.major,
      gpa: newCandidate.gpa ? Number.parseFloat(newCandidate.gpa) : undefined,
      platform: newCandidate.platform,
      experience: newCandidate.experience.split(",").map((exp) => exp.trim()),
      status: "pending",
      submittedDate: new Date().toISOString().split("T")[0],
    };

    setCandidates([...candidates, candidate]);
    setNewCandidate({
      name: "",
      email: "",
      position: "",
      electionId: "",
      year: "",
      major: "",
      gpa: "",
      platform: "",
      experience: "",
    });
    setIsCreateDialogOpen(false);
  };

  const handleStatusChange = (
    candidateId: string,
    newStatus: Candidate["status"]
  ) => {
    setCandidates(
      candidates.map((c) =>
        c.id === candidateId ? { ...c, status: newStatus } : c
      )
    );
  };

  const handleDeleteCandidate = (candidateId: string) => {
    setCandidates(candidates.filter((c) => c.id !== candidateId));
  };

  const getAvailablePositions = (electionId: string) => {
    const election = mockElections.find((e) => e.id === electionId);
    return election?.positions || [];
  };

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Candidate Management
          </h2>
          <p className="text-gray-600">
            Manage your organization's candidates for upcoming elections
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger
            render={
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Candidate
              </Button>
            }
          />
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Candidate</DialogTitle>
              <DialogDescription>
                Submit a new candidate for an upcoming election
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={newCandidate.name}
                    onChange={(e) =>
                      setNewCandidate({ ...newCandidate, name: e.target.value })
                    }
                    placeholder="Enter candidate's full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newCandidate.email}
                    onChange={(e) =>
                      setNewCandidate({
                        ...newCandidate,
                        email: e.target.value,
                      })
                    }
                    placeholder="candidate@university.edu"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="election">Election</Label>
                <Select
                  value={newCandidate.electionId}
                  onValueChange={(value) =>
                    setNewCandidate({
                      ...newCandidate,
                      electionId: value,
                      position: "",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an election" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockElections
                      .filter(
                        (e) => e.status === "active" || e.status === "scheduled"
                      )
                      .map((election) => (
                        <SelectItem key={election.id} value={election.id}>
                          {election.title}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {newCandidate.electionId && (
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Select
                    value={newCandidate.position}
                    onValueChange={(value) =>
                      setNewCandidate({ ...newCandidate, position: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a position" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailablePositions(newCandidate.electionId).map(
                        (position) => (
                          <SelectItem key={position} value={position}>
                            {position}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Academic Year</Label>
                  <Select
                    value={newCandidate.year}
                    onValueChange={(value) =>
                      setNewCandidate({ ...newCandidate, year: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Freshman">Freshman</SelectItem>
                      <SelectItem value="Sophomore">Sophomore</SelectItem>
                      <SelectItem value="Junior">Junior</SelectItem>
                      <SelectItem value="Senior">Senior</SelectItem>
                      <SelectItem value="Graduate">Graduate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="major">Major</Label>
                  <Input
                    id="major"
                    value={newCandidate.major}
                    onChange={(e) =>
                      setNewCandidate({
                        ...newCandidate,
                        major: e.target.value,
                      })
                    }
                    placeholder="e.g., Political Science"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gpa">GPA (Optional)</Label>
                  <Input
                    id="gpa"
                    type="number"
                    step="0.1"
                    min="0"
                    max="4"
                    value={newCandidate.gpa}
                    onChange={(e) =>
                      setNewCandidate({ ...newCandidate, gpa: e.target.value })
                    }
                    placeholder="3.5"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="platform">Platform Statement</Label>
                <Textarea
                  id="platform"
                  value={newCandidate.platform}
                  onChange={(e) =>
                    setNewCandidate({
                      ...newCandidate,
                      platform: e.target.value,
                    })
                  }
                  placeholder="Describe the candidate's platform and goals..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">Experience (comma-separated)</Label>
                <Textarea
                  id="experience"
                  value={newCandidate.experience}
                  onChange={(e) =>
                    setNewCandidate({
                      ...newCandidate,
                      experience: e.target.value,
                    })
                  }
                  placeholder="e.g., Student Senate, Club President, Volunteer Work"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateCandidate}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Submit Candidate
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <Select value={selectedElection} onValueChange={setSelectedElection}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Filter by election" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Elections</SelectItem>
            {mockElections.map((election) => (
              <SelectItem key={election.id} value={election.id}>
                {election.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6">
        {filteredCandidates.map((candidate) => (
          <Card key={candidate.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={candidate.image || "/placeholder.svg"}
                      alt={candidate.name}
                    />
                    <AvatarFallback className="bg-blue-100 text-lg text-blue-600">
                      {candidate.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{candidate.name}</CardTitle>
                    <CardDescription className="text-base">
                      Running for{" "}
                      <span className="font-medium text-blue-600">
                        {candidate.position}
                      </span>{" "}
                      in {candidate.electionTitle}
                    </CardDescription>
                    <div className="flex items-center space-x-2">
                      <Badge
                        className={getStatusColor(candidate.status)}
                        variant="outline"
                      >
                        {candidate.status.charAt(0).toUpperCase() +
                          candidate.status.slice(1)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Submitted:{" "}
                        {new Date(candidate.submittedDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
                <div className="flex items-center space-x-2 text-gray-600">
                  <User className="h-4 w-4" />
                  <span>{candidate.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <GraduationCap className="h-4 w-4" />
                  <span>
                    {candidate.year} - {candidate.major}
                  </span>
                </div>
                {candidate.gpa && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Award className="h-4 w-4" />
                    <span>GPA: {candidate.gpa}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <h4 className="flex items-center space-x-2 font-medium text-gray-900">
                    <FileText className="h-4 w-4" />
                    <span>Platform Statement</span>
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    {candidate.platform}
                  </p>
                </div>

                {candidate.experience.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-medium text-gray-900">
                      Experience
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {candidate.experience.map((exp, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="text-xs"
                        >
                          {exp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <div className="flex space-x-2">
                  {candidate.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          handleStatusChange(candidate.id, "approved")
                        }
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleStatusChange(candidate.id, "rejected")
                        }
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {candidate.status === "approved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleStatusChange(candidate.id, "pending")
                      }
                    >
                      Mark as Pending
                    </Button>
                  )}
                  {candidate.status === "rejected" && (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleStatusChange(candidate.id, "approved")
                      }
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve
                    </Button>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Edit className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteCandidate(candidate.id)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCandidates.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <p className="text-lg text-gray-500">No candidates found.</p>
            <p className="mt-2 text-gray-400">
              {selectedElection === "all" && statusFilter === "all"
                ? "Add your first candidate to get started."
                : "Try adjusting your filters or add new candidates."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
