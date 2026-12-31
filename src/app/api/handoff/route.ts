import { redirect } from "next/navigation";
import { getUser } from "@/server/session";
import { createTicket, signInSiteSchema } from "@/server/ticket";
import { SIGN_IN_PATH, SITES } from "@/ui/sites";

/** Sends somebody who's signed in back to the site they came from, with a ticket. */
export async function GET(request: Request): Promise<never> {
  const { searchParams } = new URL(request.url);
  const site = signInSiteSchema.safeParse(searchParams.get("to"));
  const state = searchParams.get("state");
  const user = await getUser();

  if (!user) {
    redirect("/signin");
  }

  // They came straight here, so their account asks for a ticket first
  if (!site.success || !state) {
    redirect(`${SITES.account}${SIGN_IN_PATH}`);
  }

  const ticket = await createTicket({
    email: user.email,
    site: site.data,
    state,
  });

  redirect(`${SITES[site.data]}${SIGN_IN_PATH}/done?ticket=${ticket}`);
}
