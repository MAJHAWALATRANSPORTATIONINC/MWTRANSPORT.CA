// MW paper trip envelope layout. Keep keys stable so saved drafts still load.
// PDF wording stays exactly as printed on the paper form.

export const ENVELOPE_PAPER = {
  company: "MAJHA WALA TRANSPORTATION INC",
  tel: "TEL:- 269-325-1241",
  safety: "SAFETY:- 647-375-6899",
  terminalsLabel: "TERMINALS",
  terminals: ["EDMONTON", "WINDSOR", "VAUGHAN"],
  fillNote: "Please fill in all the details clearly. The trip envelope must be turned into accounts immediately upon complete.",
  delayNote: "Note: if trip envelope is not filled properly your payment may be delayed",
  driver1: "Driver 1:",
  driver2: "Driver 2:",
  truckNo: "Truck No.",
  startDate: "Start Date:",
  endDate: "End Date:",
  startOdometer: "Start Odometer:",
  endOdometer: "End Odometer:",
  loadTitle: "Load Details",
  loadColumns: ["Date", "Trip No.", "From City / State", "To City / State", "Trailer No.", "Security Seal No."],
  fuelTitle: "Fueling Details",
  fuelColumns: ["Date", "Vendor", "Qty", "Amount", "City", "State/Prov."],
  comments: "Comments",
  driveSafe: "DRIVE SAFE",
  driveSafeLine2: "YOUR LOVED ONES ARE",
  driveSafeLine3: "WAITING FOR YOUR SAFE",
  driveSafeLine4: "RETURN",
  advanceTitle: "Advance / E.F.S Check No.",
  advanceCan: "CAN",
  advanceUs: "US",
};

export const TERMINAL_IDS = ["edmonton", "windsor", "vaughan"];
