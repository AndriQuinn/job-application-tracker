
import { User } from "@/types"
import { supabase } from "../supabase"

export async function createUser(user: User) {
    const { data: userExistData, error:userExistError } = await supabase
        .from('users')
        .select('id')
        .eq('id', user.provider + "_" + user.id)
        .eq('provider',user.provider)
        .single()
    
    if (!userExistData) {
      const { data, error } = await supabase
      .from('users')
      .insert({
        id: user.provider + "_" + user.id,
        name: user.name,
        email: user.email,
        picture_url: user.picture_url,
        provider: user.provider
      })

      if (error) console.log(error)
    }
}