
import { useEffect, useState } from "react";
import API from "./api";

import {
  Users,
  UserPlus,
  Search,
  Edit,
  Trash2,
  X,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  RefreshCw
} from "lucide-react";

function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    membershipId: "",
    phone: "",
    email: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  const loadMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/members");

      const data = response.data;
      setMembers(
        Array.isArray(data)
          ? data
          : data.members || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load members. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const filteredMembers = members.filter((member) => {
    const value = search.toLowerCase();

    return (
      member.name?.toLowerCase().includes(value) ||
      member.membershipId?.toLowerCase().includes(value) ||
      member.phone?.toLowerCase().includes(value) ||
      member.email?.toLowerCase().includes(value)
    );
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
    setError("");
  };

  const openEditModal = (member) => {
    setEditingId(member._id);

    setForm({
      name: member.name || "",
      membershipId: member.membershipId || "",
      phone: member.phone || "",
      email: member.email || "",
      address: member.address || ""
    });

    setShowModal(true);
    setError("");
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.phone.trim() || !form.membershipId.trim()) {
      setError("Name, phone number and membership ID are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const memberData = {
        name: form.name.trim(),
        membershipId: form.membershipId.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim()
      };

      if (editingId) {
        await API.put(`/members/${editingId}`, memberData);
      } else {
        await API.post("/members", memberData);
      }

      closeModal();
      await loadMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save member. Please check the details."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteMember = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await API.delete(`/members/${member._id}`);
      await loadMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this member."
      );
    }
  };

  return (
    <div className="members-page">
      <div className="page-header">
        <div>
          <h2>Members</h2>
          <p>Manage your library members and their contact details.</p>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          <UserPlus size={18} />
          Add Member
        </button>
      </div>

      <div className="members-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <Users size={23} />
          </div>
          <div>
            <span>Total Members</span>
            <h3>{members.length}</h3>
          </div>
        </div>
      </div>

      <div className="members-toolbar">
        <div className="members-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, ID, phone or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="secondary-btn"
          onClick={loadMembers}
          title="Refresh members"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && !showModal && (
        <div className="members-error">{error}</div>
      )}

      <div className="members-table-card">
        {loading ? (
          <div className="members-empty">
            Loading members...
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="members-empty">
            <Users size={42} />
            <h3>{search ? "No members found" : "No members registered yet"}</h3>
            <p>
              {search
                ? "Try searching with another name or detail."
                : "Add your first member to start managing your library."}
            </p>
            {!search && (
              <button className="primary-btn" onClick={openAddModal}>
                <UserPlus size={17} />
                Add First Member
              </button>
            )}
          </div>
        ) : (
          <div className="members-table-wrap">
            <table className="members-table">
              <thead>
                <tr>
                  <th>MEMBER</th>
                  <th>MEMBERSHIP ID</th>
                  <th>PHONE</th>
                  <th>EMAIL</th>
                  <th>ADDRESS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member._id}>
                    <td>
                      <div className="member-name-cell">
                        <div className="member-avatar">
                          {member.name?.charAt(0)?.toUpperCase() || "M"}
                        </div>
                        <strong>{member.name}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="membership-badge">
                        {member.membershipId}
                      </span>
                    </td>

                    <td>{member.phone}</td>
                    <td>{member.email || "—"}</td>
                    <td>{member.address || "—"}</td>

                    <td>
                      <div className="member-actions">
                        <button
                          className="member-edit-btn"
                          onClick={() => openEditModal(member)}
                          title="Edit member"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          className="member-delete-btn"
                          onClick={() => deleteMember(member)}
                          title="Delete member"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content member-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3>{editingId ? "Edit Member" : "Register New Member"}</h3>
                <p>Enter the member's details below.</p>
              </div>

              <button className="modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="member-form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Membership ID *</label>
                  <input
                    name="membershipId"
                    value={form.membershipId}
                    onChange={handleChange}
                    placeholder="Enter membership ID"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="form-group member-address-field">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter residential address"
                    rows="3"
                  />
                </div>
              </div>

              {error && (
                <div className="members-error">{error}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Member"
                    : "Register Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Members;
