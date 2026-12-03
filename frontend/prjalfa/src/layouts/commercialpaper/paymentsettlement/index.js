
import { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";

// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function PaymentSettlement() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({
      name: '',
      email: '',
      password: '',
    });
  
    const validateForm = () => {
      const newErrors = {};
      if (!name) {
        newErrors.name = 'Name is required';
      }
      if (!email) {
        newErrors.email = 'Email is required';
      } else if (!validateEmail(email)) {
        newErrors.email = 'Invalid email format';
      }
      if (!password) {
        newErrors.password = 'Password is required';
      } else if (password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };
  
    const validateEmail = (email) => {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(email);
    };
  
    const handleSubmit = (event) => {
      event.preventDefault();
      if (validateForm()) {
        // Submit the form
        console.log('Form submitted');
      }
    };
    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />

                <MDBox my={6}>hi this is list

                    <Grid container spacing={3} justifyContent="center">
                        <Grid item xs={12} lg={8}>
                            {/* <Card> */}
                            <Card id="basic-info" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleSubmit}>
                                    <FormField
                                        label="Name"
                                        type="text"
                                        onChange={(e) => setName(e.target.value)}
                                        error={errors.name}
                                    />
                                    <FormField
                                        label="Email"
                                        type="email"
                                        onChange={(e) => setEmail(e.target.value)}
                                        error={errors.email}
                                    />
                                    <FormField
                                        label="Password"
                                        type="password"
                                        onChange={(e) => setPassword(e.target.value)}
                                        error={errors.password}
                                    />
                                    <button type="submit">Submit</button>
                                </form>

                            </Card>
                        </Grid>
                    </Grid>


                </MDBox>
            </DashboardLayout>
        </>
    )

}