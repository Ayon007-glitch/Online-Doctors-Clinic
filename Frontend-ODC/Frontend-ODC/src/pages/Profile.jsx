import { useEffect, useState } from "react";
import API from "../services/api";

function Profile() {

    const [user, setUser] = useState({});

    // Get logged in user's email
    const email = localStorage.getItem("userEmail");

    useEffect(() => {

        API.get(`/users/profile/${email}`)
            .then((response) => {

                setUser(response.data);

            })
            .catch((error) => {

                console.log(error);
                alert("Unable to fetch profile");

            });

    }, []);

    return (

        <div className="container mt-5">

            <h2 className="text-center">User Profile</h2>

            <hr />

            <div className="card p-4">

                <h5>Name</h5>
                <p>{user.name}</p>

                <h5>Email</h5>
                <p>{user.email}</p>

                <h5>Phone</h5>
                <p>{user.phone}</p>

            </div>

        </div>

    );

}

export default Profile;