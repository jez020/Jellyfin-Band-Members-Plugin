using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace BandMembers;
public class Config : BasePluginConfiguration {
    public Band[] Bands {get;set;} = [];
}
public class Band {
    public string Id {get;set;}
    public string Name {get;set;}
    public Member[] Members {get;set;} = [];
}
public class Member {
    public string Name {get;set;}
    public string Role {get;set;}
    public string Person {get;set;}
    public string Color {get;set;}
    public string Portrait {get;set;}
    public string Dates {get;set;}
    public bool Former {get;set;}
}
public sealed record BandLink(string Id, string Name);
public sealed class Plugin : BasePlugin<Config>, IHasWebPages {
    public static Plugin Instance { get; private set; }
    public Plugin(IApplicationPaths paths, IXmlSerializer xml) : base(paths,xml) => Instance=this;
    public override Guid Id => new("cf10201d-b22d-4dd9-b244-3b4504bb883f");
    public override string Name => "Band Members";
    public override string Description => "Manage artist lineups, portraits and instruments for Jellyfin Web.";
    public IEnumerable<PluginPageInfo> GetPages() => [new PluginPageInfo {
        Name="BandMembers", DisplayName=Name, EnableInMainMenu=true, MenuIcon="groups",
        EmbeddedResourcePath="BandMembers.editor.html"
    }];
}
[ApiController, Authorize, Route("BandMembers")]
public class MembersController : ControllerBase {
    [HttpGet("{artistId:guid}")]
    public ActionResult<Member[]> Get(Guid artistId) => Ok(Plugin.Instance.Configuration.Bands
        .FirstOrDefault(b=>Guid.TryParse(b.Id,out var id)&&id==artistId)?.Members ?? []);
    [HttpGet("Person/{personId:guid}")]
    public ActionResult<BandLink[]> GetForPerson(Guid personId) => Ok(Plugin.Instance.Configuration.Bands
        .Where(b=>b.Members.Any(m=>Guid.TryParse(m.Person,out var id)&&id==personId))
        .Select(b=>new BandLink(b.Id,b.Name)).ToArray());
}
