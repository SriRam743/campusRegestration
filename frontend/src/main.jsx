import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { apiRequest } from "./api";
import "../css/styles.css";

const emptyApplication = {
  phone: "",
  dateOfBirth: "",
  gender: "",
  addressLine: "",
  city: "",
  state: "",
  postalCode: "",
  guardianName: "",
  courseName: "",
  departmentName: "",
  semester: "",
  enrollmentYear: "",
  previousQualification: "",
  statementOfPurpose: "",
};

function getStoredSession() {
  const token = localStorage.getItem("token");
  if (!token) {
    return null;
  }

  return {
    token,
    role: localStorage.getItem("role") || "STUDENT",
    fullName: localStorage.getItem("fullName") || "Student",
    email: localStorage.getItem("email") || "",
  };
}

function App() {
  const [session, setSession] = useState(getStoredSession);

  useEffect(() => {
    document.body.className = session ? "dashboard-page" : "auth-page";
  }, [session]);

  if (!session) {
    return <AuthPage onLogin={setSession} />;
  }

  return <Dashboard session={session} onLogout={() => setSession(null)} />;
}

function AuthPage({ onLogin }) {
  const [activeTab, setActiveTab] = useState("login");
  const [selectedRole, setSelectedRole] = useState("student");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ fullName: "", email: "", password: "" });
  const [loginMessage, setLoginMessage] = useState("");
  const [registerMessage, setRegisterMessage] = useState("");
  const [loginStatus, setLoginStatus] = useState("");
  const [registerStatus, setRegisterStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function loadDemo(email, password, roleLabel) {
    setActiveTab("login");
    setLoginForm({ email, password });
    setLoginStatus("");
    setLoginMessage(`Loaded ${roleLabel} demo credentials.`);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setLoginStatus("");
    setLoginMessage("Signing in...");

    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginForm.email.trim().toLowerCase(),
          password: loginForm.password,
        }),
      });

      localStorage.setItem("token", result.token);
      localStorage.setItem("role", result.role);
      localStorage.setItem("fullName", result.fullName);
      localStorage.setItem("email", result.email);
      onLogin(result);
    } catch (error) {
      setLoginStatus("status-error");
      setLoginMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setRegisterStatus("");
    setRegisterMessage("Creating your account...");

    try {
      if (selectedRole === "admin") {
        throw new Error("Admin accounts are created by the system and cannot be self-registered.");
      }

      const payload = {
        fullName: registerForm.fullName.trim(),
        email: registerForm.email.trim().toLowerCase(),
        password: registerForm.password,
      };

      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setRegisterStatus("status-success");
      setRegisterMessage("Registration successful. Please login with your new account.");
      setLoginForm({ email: payload.email, password: payload.password });
      setRegisterForm({ fullName: "", email: "", password: "" });
      setActiveTab("login");
    } catch (error) {
      setRegisterStatus("status-error");
      setRegisterMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="hero-panel">
        <span className="eyebrow">Multi-Step Registration Workflow</span>
        <div className="hero-copy">
          <h1>Launch student onboarding with clarity, security, and style.</h1>
          <p>
            CampusFlow guides students through a structured registration wizard while
            your backend enforces JWT security, role-based access, and clean relational design.
          </p>
        </div>
        <div className="demo-strip">
          <DemoButton label="Admin Demo" email="admin@college.edu" onUse={() => loadDemo("admin@college.edu", "Admin@123", "admin")} />
          <DemoButton label="Student Demo" email="student@college.edu" onUse={() => loadDemo("student@college.edu", "Student@123", "student")} />
        </div>
      </section>

      <section className="auth-card">
        <div className="role-selector">
          {["student", "admin"].map((role) => (
            <button
              className={`role-button ${selectedRole === role ? "active" : ""}`}
              key={role}
              onClick={() => setSelectedRole(role)}
              type="button"
            >
              <span>{role[0].toUpperCase() + role.slice(1)}</span>
            </button>
          ))}
        </div>

        <div className="tabs">
          <button className={`tab-button ${activeTab === "login" ? "active" : ""}`} onClick={() => setActiveTab("login")} type="button">Login</button>
          <button className={`tab-button ${activeTab === "register" ? "active" : ""}`} onClick={() => setActiveTab("register")} type="button">Register</button>
        </div>

        <form className={`form-panel ${activeTab === "login" ? "active" : ""}`} onSubmit={handleLogin}>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to continue your registration workflow.</p>
          <label>
            <span>Email</span>
            <input type="email" value={loginForm.email} onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })} required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} required />
          </label>
          <button type="submit" className="primary-button" disabled={isSubmitting}>Login</button>
          <p className={`status-text ${loginStatus}`}>{loginMessage}</p>
        </form>

        <form className={`form-panel ${activeTab === "register" ? "active" : ""}`} onSubmit={handleRegister}>
          <h2>Create account</h2>
          <p className="muted">Start as a student and submit your application in minutes.</p>
          <label>
            <span>Full Name</span>
            <input type="text" value={registerForm.fullName} onChange={(event) => setRegisterForm({ ...registerForm, fullName: event.target.value })} required />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value={registerForm.email} onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })} required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" value={registerForm.password} onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })} minLength="8" required />
          </label>
          <button type="submit" className="primary-button" disabled={isSubmitting}>Register</button>
          <p className={`status-text ${registerStatus}`}>{registerMessage}</p>
        </form>
      </section>
    </main>
  );
}

function DemoButton({ label, email, onUse }) {
  return (
    <div className="demo-card">
      <span className="demo-label">{label}</span>
      <strong>{email}</strong>
      <button className="ghost-button demo-button" type="button" onClick={onUse}>Use Demo</button>
    </div>
  );
}

function Dashboard({ session, onLogout }) {
  const [activeView, setActiveView] = useState("overview");
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState(emptyApplication);
  const isAdmin = session.role === "ADMIN";

  const stats = useMemo(() => ({
    total: applications.length,
    pending: applications.filter((item) => item.status === "PENDING").length,
    approved: applications.filter((item) => item.status === "APPROVED").length,
  }), [applications]);

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setApplications(await apiRequest("/applications", { method: "GET" }));
    } catch (error) {
      setMessage(error.message);
      setMessageType("status-error");
    }
  }

  function openView(view) {
    if (isAdmin && view === "wizard") {
      setMessage("Admin users review applications instead of submitting new ones.");
      setMessageType("status-error");
      setActiveView("applications");
      return;
    }

    setActiveView(view);
  }

  function logout() {
    localStorage.clear();
    onLogout();
  }

  async function submitApplication(event) {
    event.preventDefault();
    if (isAdmin) {
      setMessage("Admin users cannot submit student applications.");
      setMessageType("status-error");
      return;
    }

    try {
      await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          semester: Number(form.semester),
          enrollmentYear: Number(form.enrollmentYear),
        }),
      });

      setMessage("Application submitted successfully.");
      setMessageType("status-success");
      setForm(emptyApplication);
      setCurrentStep(1);
      setActiveView("applications");
      await loadApplications();
    } catch (error) {
      setMessage(error.message);
      setMessageType("status-error");
    }
  }

  async function deleteApplication(id) {
    try {
      await apiRequest(`/applications/${id}`, { method: "DELETE" });
      await loadApplications();
    } catch (error) {
      setMessage(error.message);
      setMessageType("status-error");
    }
  }

  async function updateStatus(id, status) {
    try {
      await apiRequest(`/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadApplications();
    } catch (error) {
      setMessage(error.message);
      setMessageType("status-error");
    }
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div>
          <span className="eyebrow">CampusFlow</span>
          <h1>Registration Hub</h1>
          <nav className="side-nav">
            <NavButton label="Overview" view="overview" activeView={activeView} onOpen={openView} />
            <NavButton label={isAdmin ? "Admin Notes" : "New Application"} view="wizard" activeView={activeView} onOpen={openView} />
            <NavButton label="Applications" view="applications" activeView={activeView} onOpen={openView} />
          </nav>
        </div>
        <button className="ghost-button" onClick={logout} type="button">Logout</button>
      </aside>

      <main className="content">
        <section className="topbar">
          <div>
            <p className="muted small">Logged in as</p>
            <h2>{session.fullName}</h2>
            <p className="muted">
              {isAdmin
                ? "You are reviewing all student registrations and updating their status."
                : "Complete your registration workflow and track your own submissions."}
            </p>
          </div>
          <div className="badge">{session.role}</div>
        </section>

        <section className={`view-panel ${activeView === "overview" ? "active" : ""}`}>
          <StatsGrid stats={stats} />
          {isAdmin && (
            <WorkflowCard
              title="Admin Controls"
              copy="Review every submission, update approval status, and monitor the intake pipeline."
              buttonLabel="Review Applications"
              onClick={() => openView("applications")}
              steps={["Open applications", "Inspect student records", "Approve or reject", "Refresh live stats"]}
            />
          )}
          <WorkflowCard
            title={isAdmin ? "Admin Review Summary" : "Workflow Summary"}
            copy={isAdmin ? "Admins review submissions in the applications section." : "Use the wizard to submit your complete registration details."}
            buttonLabel={isAdmin ? "Open Applications" : "Start Wizard"}
            onClick={() => openView(isAdmin ? "applications" : "wizard")}
            steps={["Personal details", "Academic information", "Contact and guardian details", "Review and submit"]}
          />
        </section>

        <section className={`view-panel ${activeView === "wizard" ? "active" : ""}`}>
          <ApplicationWizard
            form={form}
            setForm={setForm}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            onSubmit={submitApplication}
            message={message}
            messageType={messageType}
          />
        </section>

        <section className={`view-panel ${activeView === "applications" ? "active" : ""}`}>
          <ApplicationsTable
            applications={applications}
            isAdmin={isAdmin}
            onRefresh={loadApplications}
            onDelete={deleteApplication}
            onUpdateStatus={updateStatus}
          />
          <p className={`status-text ${messageType}`}>{message}</p>
        </section>
      </main>
    </div>
  );
}

function NavButton({ label, view, activeView, onOpen }) {
  return (
    <button className={`nav-item ${activeView === view ? "active" : ""}`} onClick={() => onOpen(view)} type="button">
      {label}
    </button>
  );
}

function StatsGrid({ stats }) {
  return (
    <div className="stats-grid">
      <article className="stat-card"><span>Total Applications</span><strong>{stats.total}</strong></article>
      <article className="stat-card"><span>Pending</span><strong>{stats.pending}</strong></article>
      <article className="stat-card"><span>Approved</span><strong>{stats.approved}</strong></article>
    </div>
  );
}

function WorkflowCard({ title, copy, buttonLabel, onClick, steps }) {
  return (
    <section className="glass-card">
      <div className="section-heading">
        <div>
          <h3>{title}</h3>
          <p className="muted">{copy}</p>
        </div>
        <button className="primary-button small-button" onClick={onClick} type="button">{buttonLabel}</button>
      </div>
      <div className="timeline">
        {steps.map((step, index) => (
          <div className="timeline-item" key={step}><span>{index + 1}</span>{step}</div>
        ))}
      </div>
    </section>
  );
}

function ApplicationWizard({ form, setForm, currentStep, setCurrentStep, onSubmit, message, messageType }) {
  function updateField(field, value) {
    setForm({ ...form, [field]: value });
  }

  function nextStep() {
    setCurrentStep(Math.min(currentStep + 1, 4));
  }

  function previousStep() {
    setCurrentStep(Math.max(currentStep - 1, 1));
  }

  return (
    <div className="glass-card">
      <div className="section-heading">
        <div>
          <h3>Registration Wizard</h3>
          <p className="muted">Complete the multi-step form and submit it for review.</p>
        </div>
        <div className="progress-pill">Step <span>{currentStep}</span> / 4</div>
      </div>
      <form onSubmit={onSubmit}>
        {currentStep === 1 && (
          <div className="form-grid">
            <Field label="Phone" value={form.phone} onChange={(value) => updateField("phone", value)} />
            <Field label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(value) => updateField("dateOfBirth", value)} />
            <label>
              <span>Gender</span>
              <select value={form.gender} onChange={(event) => updateField("gender", event.target.value)} required>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </label>
            <Field label="Address" className="full-span" value={form.addressLine} onChange={(value) => updateField("addressLine", value)} />
          </div>
        )}
        {currentStep === 2 && (
          <div className="form-grid">
            <Field label="Course Name" value={form.courseName} onChange={(value) => updateField("courseName", value)} />
            <Field label="Department" value={form.departmentName} onChange={(value) => updateField("departmentName", value)} />
            <Field label="Semester" type="number" min="1" max="12" value={form.semester} onChange={(value) => updateField("semester", value)} />
            <Field label="Enrollment Year" type="number" min="2020" max="2035" value={form.enrollmentYear} onChange={(value) => updateField("enrollmentYear", value)} />
          </div>
        )}
        {currentStep === 3 && (
          <div className="form-grid">
            <Field label="City" value={form.city} onChange={(value) => updateField("city", value)} />
            <Field label="State" value={form.state} onChange={(value) => updateField("state", value)} />
            <Field label="Postal Code" value={form.postalCode} onChange={(value) => updateField("postalCode", value)} />
            <Field label="Guardian Name" value={form.guardianName} onChange={(value) => updateField("guardianName", value)} />
          </div>
        )}
        {currentStep === 4 && (
          <div className="form-grid">
            <Field label="Previous Qualification" value={form.previousQualification} onChange={(value) => updateField("previousQualification", value)} />
            <label className="full-span">
              <span>Statement of Purpose</span>
              <textarea rows="5" value={form.statementOfPurpose} onChange={(event) => updateField("statementOfPurpose", event.target.value)} required />
            </label>
          </div>
        )}

        <div className="wizard-actions">
          <button type="button" className="ghost-button" onClick={previousStep} disabled={currentStep === 1}>Previous</button>
          {currentStep < 4 ? (
            <button type="button" className="primary-button" onClick={nextStep}>Next</button>
          ) : (
            <button type="submit" className="primary-button">Submit Application</button>
          )}
        </div>
        <p className={`status-text ${messageType}`}>{message}</p>
      </form>
    </div>
  );
}

function Field({ label, type = "text", className = "", value, onChange, min, max }) {
  return (
    <label className={className}>
      <span>{label}</span>
      <input type={type} min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
  );
}

function ApplicationsTable({ applications, isAdmin, onRefresh, onDelete, onUpdateStatus }) {
  return (
    <div className="glass-card">
      <div className="section-heading">
        <div>
          <h3>Submitted Applications</h3>
          <p className="muted">Students see their records. Admins see everyone.</p>
        </div>
        <button className="ghost-button" onClick={onRefresh} type="button">Refresh</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Course</th>
              <th>Department</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.length === 0 && (
              <tr><td colSpan="7">No applications yet.</td></tr>
            )}
            {applications.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.fullName || item.studentName || "-"}</td>
                <td>{item.courseName}</td>
                <td>{item.departmentName}</td>
                <td>{item.status}</td>
                <td>{item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "-"}</td>
                <td>
                  <div className="action-stack">
                    {isAdmin && (
                      <select defaultValue={item.status} onChange={(event) => onUpdateStatus(item.id, event.target.value)}>
                        <option value="PENDING">PENDING</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    )}
                    <button className="ghost-button action-button" onClick={() => onDelete(item.id)} type="button">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
