import { useEffect, useState } from "react";
import API from "../services/api";

function UpdateProfile() {

    const [user, setUser] = useState({
        name: "",
        email: "",
        phone: ""
    });

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    const currentEmail = localStorage.getItem("userEmail");

    // Load current profile
    useEffect(() => {

        if (!currentEmail) {
            alert("Please login first");
            setLoading(false);
            return;
        }

        API.get(`/users/profile/${encodeURIComponent(currentEmail)}`)
            .then((response) => {

                if (response.data) {
                    setUser(response.data);
                }

            })
            .catch((error) => {

                console.log(error);
                alert("Unable to load profile");

            })
            .finally(() => {
                setLoading(false);
            });

    }, [currentEmail]);

    // Handle input changes
    const handleChange = (e) => {

        setUser({
            ...user,
            [e.target.name]: e.target.value
        });

    };

    // Update profile
    const handleSubmit = async (e) => {

        e.preventDefault();

        setUpdating(true);

        try {

            const response = await API.put("/users/update", {
                currentEmail: currentEmail,
                name: user.name,
                email: user.email,
                phone: user.phone
            });

            if (response.data.success) {

                // Update stored email if changed
                localStorage.setItem("userEmail", user.email);

                alert(response.data.message);

            } else {

                alert(response.data.message);

            }

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                "Profile Update Failed"
            );

        } finally {

            setUpdating(false);

        }

    };

    if (loading) {
        return <div className="container mt-5">Loading profile...</div>;
    }

    return (

        <div className="container mt-5">

            <h2>Update Profile</h2>

            <hr />

            <form onSubmit={handleSubmit}>

                <label className="form-label">Name</label>

                <input
                    type="text"
                    className="form-control mb-3"
                    name="name"
                    value={user.name}
                    onChange={handleChange}
                    required
                    minLength="3"
                    maxLength="50"
                />

                <label className="form-label">Email</label>

                <input
                    type="email"
                    className="form-control mb-3"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                    required
                />

                <label className="form-label">Phone</label>

                <input
                    type="tel"
                    className="form-control mb-3"
                    name="phone"
                    value={user.phone}
                    onChange={handleChange}
                    required
                    pattern="[0-9]{10}"
                    maxLength="10"
                    title="Enter exactly 10 digits"
                />

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={updating}
                >

                    {updating ? "Updating..." : "Update Profile"}

                </button>

            </form>

        </div>

    );

}

export default UpdateProfile;