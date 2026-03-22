import React from "react";
import OfficerManagement from "./OfficerManagement";

// Reusing the Officer Management logic for the Responder view
const OfficerTeams = () => {
  return (
    <div className="p-2">
      <OfficerManagement />
    </div>
  );
};

export default OfficerTeams;