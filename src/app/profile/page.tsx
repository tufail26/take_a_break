import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileClient from "@/components/profile-client";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile");
  }

  const profile = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      homeCity: true,
      country: true,
      interests: true,
      kycStatus: true,
      _count: {
        select: {
          cohortMemberships: true,
          wishlists: true,
        },
      },
    },
  });

  if (!profile) {
    redirect("/login?callbackUrl=/profile");
  }

  return <ProfileClient profile={profile} />;
}