import { useEffect, useState } from "react";
import API from "../services/api";

function ContactMessages() {

    const [messages, setMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [reply, setReply] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = () => {
        setLoading(true);

        API.get("/contact")
            .then((res) => {
                setMessages(res.data);
            })
            .catch(() => {
                alert("Unable to load messages");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const openMessage = (message) => {
        setSelectedMessage(message);
        setReply("");
    };

    const sendReply = () => {

        if (!reply.trim()) {
            alert("Please write a reply first");
            return;
        }

        if (!window.confirm("Send this reply to the patient's email?")) {
            return;
        }

        setSending(true);

        API.post(`/contact/${selectedMessage.id}/reply`, {
            reply: reply
        })
            .then((res) => {
                alert("Reply sent successfully!");

                setSelectedMessage(res.data);
                setReply("");

                loadMessages();
            })
            .catch((error) => {
                alert(
                    error.response?.data?.message ||
                    "Unable to send reply. Please check your email configuration."
                );
            })
            .finally(() => {
                setSending(false);
            });
    };

    const updateStatus = (id, status) => {

        API.put(`/contact/${id}/status`, {
            status: status
        })
            .then((res) => {

                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === id ? res.data : msg
                    )
                );

                if (selectedMessage?.id === id) {
                    setSelectedMessage(res.data);
                }

            })
            .catch(() => {
                alert("Unable to update status");
            });
    };

    const deleteMessage = (id) => {

        if (!window.confirm("Are you sure you want to delete this message?")) {
            return;
        }

        API.delete(`/contact/${id}`)
            .then(() => {

                alert("Message deleted successfully");

                setMessages((prev) =>
                    prev.filter((msg) => msg.id !== id)
                );

                if (selectedMessage?.id === id) {
                    setSelectedMessage(null);
                }

            })
            .catch(() => {
                alert("Unable to delete message");
            });
    };

    const filteredMessages = messages.filter((message) => {

        const searchText = search.toLowerCase();

        return (
            message.name?.toLowerCase().includes(searchText) ||
            message.email?.toLowerCase().includes(searchText) ||
            message.subject?.toLowerCase().includes(searchText) ||
            message.message?.toLowerCase().includes(searchText)
        );

    });

    const getStatusClass = (status) => {

        switch (status) {
            case "NEW":
                return "bg-danger";

            case "IN_PROGRESS":
                return "bg-warning text-dark";

            case "REPLIED":
                return "bg-success";

            case "RESOLVED":
                return "bg-secondary";

            default:
                return "bg-secondary";
        }
    };

    return (

        <div className="container mt-5 mb-5">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h2>Contact Queries Inbox</h2>

                <button
                    className="btn btn-outline-primary"
                    onClick={loadMessages}
                >
                    Refresh
                </button>

            </div>

            {/* Search */}

            <input
                type="text"
                className="form-control mb-4"
                placeholder="Search by name, email, subject or message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {/* Messages Table */}

            <div className="table-responsive">

                <table className="table table-bordered table-hover align-middle">

                    <thead className="table-dark">

                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Subject</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>

                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="5" className="text-center">
                                    Loading messages...
                                </td>
                            </tr>

                        ) : filteredMessages.length === 0 ? (

                            <tr>
                                <td colSpan="5" className="text-center">
                                    No contact messages found.
                                </td>
                            </tr>

                        ) : (

                            filteredMessages.map((message) => (

                                <tr key={message.id}>

                                    <td>{message.name}</td>

                                    <td>{message.email}</td>

                                    <td>{message.subject}</td>

                                    <td>
                                        <span className={`badge ${getStatusClass(message.status)}`}>
                                            {message.status || "NEW"}
                                        </span>
                                    </td>

                                    <td>

                                        <button
                                            className="btn btn-sm btn-primary me-2"
                                            onClick={() => openMessage(message)}
                                        >
                                            View
                                        </button>

                                        <button
                                            className="btn btn-sm btn-danger"
                                            onClick={() => deleteMessage(message.id)}
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

            {/* Selected Message Details */}

            {selectedMessage && (

                <div className="card shadow mt-4">

                    <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">

                        <h5 className="mb-0">
                            Contact Query Details
                        </h5>

                        <button
                            className="btn btn-sm btn-light"
                            onClick={() => setSelectedMessage(null)}
                        >
                            Close
                        </button>

                    </div>

                    <div className="card-body">

                        <p>
                            <strong>Name:</strong> {selectedMessage.name}
                        </p>

                        <p>
                            <strong>Email:</strong> {selectedMessage.email}
                        </p>

                        <p>
                            <strong>Subject:</strong> {selectedMessage.subject}
                        </p>

                        <p>
                            <strong>Message:</strong>
                        </p>

                        <div className="border rounded p-3 mb-3">
                            {selectedMessage.message}
                        </div>

                        <p>
                            <strong>Status:</strong>{" "}
                            <span className={`badge ${getStatusClass(selectedMessage.status)}`}>
                                {selectedMessage.status || "NEW"}
                            </span>
                        </p>

                        {/* Status Update */}

                        <div className="mb-4">

                            <label className="form-label">
                                Update Status
                            </label>

                            <select
                                className="form-select"
                                value={selectedMessage.status || "NEW"}
                                onChange={(e) =>
                                    updateStatus(selectedMessage.id, e.target.value)
                                }
                            >
                                <option value="NEW">New</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="REPLIED">Replied</option>
                                <option value="RESOLVED">Resolved</option>

                            </select>

                        </div>

                        {/* Previous Reply */}

                        {selectedMessage.adminReply && (

                            <div className="alert alert-success">

                                <strong>Previous Admin Reply:</strong>

                                <p className="mb-1 mt-2">
                                    {selectedMessage.adminReply}
                                </p>

                                <small>
                                    Replied at: {selectedMessage.repliedAt
                                        ? new Date(selectedMessage.repliedAt).toLocaleString()
                                        : "Not available"}
                                </small>

                            </div>

                        )}

                        {/* Reply Section */}

                        <hr />

                        <h5 className="mb-3">
                            Reply to Patient
                        </h5>

                        <textarea
                            className="form-control mb-3"
                            rows="5"
                            placeholder="Write your reply here..."
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                        />

                        <button
                            className="btn btn-success"
                            onClick={sendReply}
                            disabled={sending}
                        >
                            {sending ? "Sending..." : "Send Email Reply"}
                        </button>

                    </div>

                </div>

            )}

        </div>

    );

}

export default ContactMessages;