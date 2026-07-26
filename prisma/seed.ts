import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.schedule.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.employee.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  const manager = await prisma.employee.create({
    data: {
      fullName: "Manager User",
      email: "manager@example.com",
      password: hashedPassword,
      role: Role.Manager,
      department: "Operations",
    },
  });

  const employees = await Promise.all(
    [
      "employee1@example.com",
      "employee2@example.com",
      "employee3@example.com",
      "employee4@example.com",
      "employee5@example.com",
    ].map((email, index) =>
      prisma.employee.create({
        data: {
          fullName: `Employee ${index + 1}`,
          email,
          password: hashedPassword,
          role: Role.Employee,
          department: index % 2 === 0 ? "Support" : "Sales",
        },
      })
    )
  );

  const [morning, afternoon, night] = await Promise.all([
    prisma.shift.create({
      data: { name: "Morning", startTime: "09:00", endTime: "17:00" },
    }),
    prisma.shift.create({
      data: { name: "Afternoon", startTime: "13:00", endTime: "21:00" },
    }),
    prisma.shift.create({
      data: { name: "Night", startTime: "21:00", endTime: "05:00" },
    }),
  ]);

  const base = new Date();
  base.setHours(0, 0, 0, 0);

  const day = (offset: number) => {
    const value = new Date(base);
    value.setDate(value.getDate() + offset);
    return value;
  };

  await prisma.schedule.createMany({
    data: [
      { employeeId: employees[0].id, shiftId: morning.id, workDate: day(1) },
      { employeeId: employees[0].id, shiftId: afternoon.id, workDate: day(3) },
      { employeeId: employees[1].id, shiftId: night.id, workDate: day(1) },
      { employeeId: employees[2].id, shiftId: morning.id, workDate: day(2) },
      { employeeId: employees[3].id, shiftId: afternoon.id, workDate: day(4) },
    ],
  });

  await prisma.leaveRequest.createMany({
    data: [
      {
        employeeId: employees[0].id,
        startDate: day(6),
        endDate: day(7),
        reason: "Personal commitment",
        status: "Pending",
      },
      {
        employeeId: employees[1].id,
        startDate: day(-3),
        endDate: day(-2),
        reason: "Medical appointment",
        status: "Approved",
      },
      {
        employeeId: employees[2].id,
        startDate: day(8),
        endDate: day(8),
        reason: "Family event",
        status: "Rejected",
      },
    ],
  });

  console.log(`Seeded manager ${manager.email} and ${employees.length} employees.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
