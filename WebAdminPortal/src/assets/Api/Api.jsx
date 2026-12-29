import { notification } from "antd";
import axios from "axios";
import { BiInfoCircle } from "react-icons/bi";

let GetAxios = async (Api) => {
  console.log("Get api Chali");
  try {
    const response = await axios.get(Api);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error.message); // Log error message
    console.error("Response:", error.response); // Log response error details if available
    throw error; // Rethrow the error to be caught in the calling function
  }
};

const PostAxios = async (Api, data) => {
  console.log("Post Chala ");
  try {
    const response = await axios.post(Api, data);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error.message); // Log error message
    console.error("Response:", error.response); // Log response error details if available
    throw error; // Rethrow the error to be caught in the calling function
  }
};

let PutAxios = async (Api, data) => {
  console.log("Put api Chali");
  try {
    const response = await axios.put(Api, data);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error.message); // Log error message
    console.error("Response:", error.response); // Log response error details if available
    throw error; // Rethrow the error to be caught in the calling function
  }
};

let PatchAxios = async (Api, data) => {
  console.log("Patch api Chali");
  try {
    const response = await axios.patch(Api, data);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error.message); // Log error message
    console.error("Response:", error.response); // Log response error details if available
    throw error; // Rethrow the error to be caught in the calling function
  }
};

let DeleteAxios = async (Api) => {
  console.log("Delete api Chali");
  try {
    const response = await axios.delete(Api);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error.message); // Log error message
    console.error("Response:", error.response); // Log response error details if available
    throw error; // Rethrow the error to be caught in the calling function
  }
};

let DateHandler = async (value) => {
  // console.log("DateHandler Chal gaya", value);
  let a = await new Date(value);
  return a;
};

// Add this function inside your ResultsTables component, before the return statement

const getYear = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return d.getFullYear();
};

const openNotification = (type, placement, message, description) => {
  notification[type]({
    message: <span style={{ fontWeight: "600" }}>{message}</span>,
    description,
    placement: placement || "topRight", // ✅ default safe placement
    duration: 3, // stays until user closes
  });
};

const toCommaAndDollar = (x) =>
  "$" +
  Math.ceil(x)
    .toFixed(0)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const toNumericValue = (formattedValue) => {
  if (formattedValue && typeof formattedValue === "string") {
    return formattedValue.replace(/[$,]/g, "");
  }
  return "0";
};

let toPercentage = (x) => {
  if (typeof x !== "number" || isNaN(x)) {
    throw new Error("Input must be a valid number");
  }
  return x.toFixed(2) + "%";
};

let RenderName = (Input) => {
  if (Input === "client") {
    return localStorage.getItem("UserName");
  } else if (Input === "partner") {
    return localStorage.getItem("PartnerName");
  } else if (Input === "joint") {
    let userStatus = localStorage.getItem("UserStatus");
    if (userStatus === "Married") {
      return (
        localStorage.getItem("UserName") +
        " + " +
        localStorage.getItem("PartnerName")
      );
    } else {
      return localStorage.getItem("UserName");
    }
  }
};

const handleInputChange = (
  e,
  setFieldValue,
  FormulaSetting,
  values,
  stakeHolder
) => {
  let value = parseFloat(e.target.value.replace(/[^0-9.]+/g, "")); // Remove all non-numeric characters except '.'

  if (value > 100) {
    setFieldValue(e.target.name, "100%");

    // Call your custom formula logic
    FormulaSetting(values, setFieldValue, e.target, stakeHolder);
  } else {
    setFieldValue(e.target.name, e.target.value); // Update value without '%'
  }
};

const handleInputFocus = (e, setFieldValue) => {
  // Remove the percentage sign
  let value = e.target.value.replace(/[^0-9.]+/g, ""); // Remove all non-numeric characters except '.'
  setFieldValue(e.target.name, value); // Update value without '%'
};

const handleInputKeyDown = (e) => {
  const allowedKeys = [
    "Backspace",
    "Delete",
    "ArrowLeft",
    "ArrowRight",
    "Tab",
    "Home",
    "End",
    "Escape",
    ".",
  ];

  // Allow default behavior for allowed keys
  if (allowedKeys.includes(e.key)) {
    return; // Let default behavior happen
  }

  // Trigger onBlur on pressing Enter (for example)
  if (e.key === "Enter") {
    e.target.blur(); // This will trigger the onBlur event
  }

  // Prevent non-numeric input
  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault();
  }
};

const handleInputBlur = (
  e,
  setFieldValue,
  toPercentage,
  FormulaSetting,
  values,
  stakeHolder
) => {
  let value = e.target.value.replace(/[^0-9.]+/g, "");
  let numericValue = parseFloat(value);

  // Validate and convert to percentage if necessary
  if (!isNaN(numericValue)) {
    if (numericValue > 100) {
      numericValue = 100;
    }
    setFieldValue(e.target.name, toPercentage(numericValue));
  } else {
    setFieldValue(e.target.name, ""); // Clear if not valid
  }

  // Call your custom formula logic
  FormulaSetting(values, setFieldValue, e.target, stakeHolder);
};

const validateName = (value) => {
  const filteredValue = value.replace(/[^a-zA-Z\s]/g, ""); // Allow only letters and spaces
  return filteredValue;
};

const touchFields = async (
  setFieldTouched,
  fieldNames,
  values,
  validateForm
) => {
  let isValid = true;
  let firstInvalidField = null;

  for (const fieldName of fieldNames) {
    setFieldTouched(fieldName, true, false); // Mark field as touched
  }

  // Wait for validateForm to resolve
  const fieldErrors = await validateForm(values);

  // console.log(fieldErrors); // Log the resolved validation errors

  // Check if any of the touched fields have errors
  for (const fieldName of fieldNames) {
    if (fieldErrors[fieldName]) {
      isValid = false; // If validation fails for any field, set isValid to false
      if (!firstInvalidField) {
        firstInvalidField = fieldErrors[fieldName]; // Store the first invalid field
      }
    }
  }

  if (!isValid && firstInvalidField) {
    // Show notification for the first invalid field
    openNotification(
      "error",
      "topRight",
      "Validation Error",
      // `The field "${firstInvalidField}" is required or invalid.`
      firstInvalidField
    );
  }

  return isValid; // Return true if all fields are valid, false otherwise
};

async function handleTouchFields(
  location,
  setFieldTouched,
  values,
  validateForm
) {
  // Extract currentPath and cLocation from the provided location
  const [currentPath, cLocation] = location.pathname.split("/").slice(1, 3);

  // Define the fields to be touched based on the location
  const fieldsByLocation = {
    "/OccupationalFinancialInformation/": [
      "EmploymentStatus_Situation",
    ],
    "/Health_MedicalHistory/Q1": [
      //set 0
      "heartDiseaseConditions_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q2": [
      "HighBloodPressureHighCholesterol_DateOfDiagnosis",
    ],
    "/Health_MedicalHistory/Q3": [
      //set 0
      "RespiratoryConditions_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q4": [
      //set 0
      "CancerTumorsCysts_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q5": [
      //set 0
      "Diabetes_TypeDiabetes",
    ],
    "/Health_MedicalHistory/Q6": [
      //set 0
      "MentalHealthConditions_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q7": [
      //set 0
      "BackNeckPain_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q8": [
      //set 0
      "StrokeNeurologicalConditions_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q9": [
      //set 0
      "LiverKidneyGastrointestinalConditions_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q10": [
      //set 0
      "ArthritisJointDisorders_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q11": [
      //set 0
      "HIVAIDSOtherImmuneSystemDisorders_DateOfDiagnosis0",
    ],
    "/Health_MedicalHistory/Q12": [
      //set 0
      "SurgeriesOperations_TypeOfSurgeryOperation",
    ],
    "/LifestyleInformation/Q1": [
      //set 0
      "LifestyleInformation_Smoker",
    ],
    "/LifestyleInformation/Q2": [
      //set 0
      "hazardousActivitiesSports_ActivityType0",
    ],
    "/FamilyMedicalHistory/Q1": [
      "FamilyMedicalHistory_Type_0",
    ],
  };

  // Determine the fields to be validated based on the current path
  const fieldsToTouch =
    fieldsByLocation[`/${currentPath}/${cLocation || ""}`] || [];

  // Use the touchFields helper to validate and touch the fields
  const touchFieldsResult = await touchFields(
    setFieldTouched,
    fieldsToTouch,
    values,
    validateForm
  );

  // console.log(values, `/${currentPath}/${cLocation || ""}`, fieldsToTouch);
  // console.log(touchFieldsResult); // Log the validation result

  return touchFieldsResult; // Return true if all fields are valid, false otherwise
}

export {
  DeleteAxios,
  GetAxios,
  PostAxios,
  PutAxios,
  PatchAxios,
  DateHandler,
  openNotification,
  toCommaAndDollar,
  toNumericValue,
  toPercentage,
  RenderName,
  handleInputChange,
  handleInputFocus,
  handleInputKeyDown,
  handleInputBlur,
  validateName,
  touchFields,
  handleTouchFields,
  getYear,
};
