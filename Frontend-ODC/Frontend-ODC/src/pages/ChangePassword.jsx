import { useState } from "react";
import API from "../services/api";

function ChangePassword() {

    const [data, setData] = useState({
        email: localStorage.getItem("userEmail"),
        oldPassword: "",
        newPassword: ""
    });

    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {

        e.preventDefault();

        API.post("/users/change-password", data)
            .then((res) => {

                alert(res.data.message);

            })
            .catch(() => {

                alert("Unable to change password");

            });

    };

    return (

        <div className="container mt-5">

            <h2>Change Password</h2>

            <hr />

            <form onSubmit={handleSubmit}>

                <input
                    type="password"
                    name="oldPassword"
                    placeholder="Old Password"
                    className="form-control mb-3"
                    onChange={handleChange}
                />

                <input
                    type="password"
                    name="newPassword"
                    placeholder="New Password"
                    className="form-control mb-3"
                    onChange={handleChange}
                />

                <button className="btn btn-primary">

                    Change Password

                </button>

            </form>

        </div>

    );
}

export default ChangePassword;